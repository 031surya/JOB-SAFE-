// script.js - Dashboard functionality (updated with auth integration)

// Initialize dashboard with user context
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // Display user name
    const user = JSON.parse(currentUser);
    const userDisplay = document.getElementById('userDisplay');
    if (userDisplay) {
        userDisplay.textContent = user.name;
    }

    // ---------- Your Original Scam Detection Logic ----------
    const SUSPICIOUS_KEYWORDS = [
        "lottery", "work from home", "no experience", "fast cash", "huge income",
        "envelope stuffing", "double your money", "millionaire", "unemployed",
        "stay at home", "rich quick", "wire money", "western union"
    ];
    const PERSONAL_EMAIL_DOMAINS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "aol.com", "icloud.com"];
    const UPFRONT_PAYMENT_PHRASES = ["registration fee", "processing fee", "advance payment", "security deposit", "pay to start", "send money", "paypal.me", "upi"];

    function analyzeRisk(text) {
        if (!text || text.trim().length < 5) return { score: 0, reasons: ["No valid job description entered."] };
        const lower = text.toLowerCase();
        let reasons = [];
        let score = 0;

        // 1. unrealistic salary
        if (/\d{2,}lakh|\d{2,}lac|\d{2,}k\s*per\s*month|5lakh|\₹\s*[5-9][0-9]{2,}/i.test(lower) && /no experience|fresher|entry/i.test(lower)) {
            reasons.push("⚠️ Unrealistic salary for freshers/inexperienced");
            score += 30;
        } else if (/\d{1,}lakh|\d{2,}k\s*per\s*month/i.test(lower)) {
            score += 10;
        }

        // 2. personal email domains
        const emailMatch = lower.match(/[\w.-]+@[\w.-]+\.\w+/gi);
        if (emailMatch) {
            for (let email of emailMatch) {
                for (let domain of PERSONAL_EMAIL_DOMAINS) {
                    if (email.toLowerCase().includes(domain)) {
                        reasons.push(`📧 Personal email domain (${domain}) — not corporate`);
                        score += 35;
                        break;
                    }
                }
            }
        }

        // 3. upfront payment request
        for (let phrase of UPFRONT_PAYMENT_PHRASES) {
            if (lower.includes(phrase)) {
                reasons.push(`💰 Upfront payment phrase: "${phrase}"`);
                score += 40;
                break;
            }
        }

        // 4. suspicious keywords
        let foundKeywords = [];
        for (let kw of SUSPICIOUS_KEYWORDS) {
            if (lower.includes(kw)) {
                foundKeywords.push(kw);
            }
        }
        if (foundKeywords.length > 0) {
            reasons.push(`🚩 Suspicious keywords: ${foundKeywords.slice(0,3).join(', ')}${foundKeywords.length>3 ? ' …' : ''}`);
            score += Math.min(15 * foundKeywords.length, 35);
        }

        let finalScore = Math.min(100, Math.max(0, score));
        if (reasons.length === 0) reasons.push("✅ No obvious scam patterns detected (low risk).");
        else if (reasons.length > 0 && finalScore > 70) reasons.unshift("🔴 HIGH RISK: multiple scam indicators");
        else if (finalScore > 40) reasons.unshift("🟡 MEDIUM RISK: some suspicious signals");

        return { score: finalScore, reasons };
    }

    // localStorage history
    const STORAGE_KEY = "scanHistory";
    let history = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    function updateHistory(newItem) {
        history.unshift(newItem);
        if (history.length > 5) history.pop();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
        renderHistory();
    }

    function getRiskLevel(score) {
        if (score < 30) return 'low';
        if (score < 60) return 'medium';
        return 'high';
    }

    function updateStats() {
        let total = history.length;
        let high = history.filter(h => h.riskLevel === 'high').length;
        let medium = history.filter(h => h.riskLevel === 'medium').length;
        let low = history.filter(h => h.riskLevel === 'low').length;

        document.getElementById('totalChecks').innerText = total;
        document.getElementById('highCount').innerText = high;
        document.getElementById('mediumCount').innerText = medium;
        document.getElementById('lowCount').innerText = low;
    }

    function renderHistory() {
        const container = document.getElementById('historyContainer');
        if (!container) return;
        if (history.length === 0) {
            container.innerHTML = `<div class="history-item" style="opacity:0.7">No previous scans</div>`;
            return;
        }
        let html = '';
        history.forEach((item, idx) => {
            let preview = item.textPreview.length > 25 ? item.textPreview.slice(0, 22) + '…' : item.textPreview;
            let riskClass = item.riskLevel === 'high' ? 'high-risk-badge' : (item.riskLevel === 'medium' ? 'medium-risk-badge' : 'low-risk-badge');
            html += `<div class="history-item" data-index="${idx}">
                <i class="fas fa-file-alt" style="color:#aaa;"></i>
                <span>${preview}</span>
                <span class="history-risk ${riskClass}">${item.riskLevel}</span>
            </div>`;
        });
        container.innerHTML = html;

        document.querySelectorAll('.history-item').forEach(card => {
            card.addEventListener('click', (e) => {
                const index = card.dataset.index;
                if (history[index]) {
                    document.getElementById('jobInput').value = history[index].fullText || history[index].textPreview;
                }
            });
        });
    }

    function displayResults(score, reasons, jobText) {
        const percentEl = document.getElementById('riskPercent');
        const gaugeEl = document.getElementById('riskGaugeFill');
        percentEl.innerText = score + '%';
        gaugeEl.style.width = score + '%';

        const listEl = document.getElementById('reasonsList');
        listEl.innerHTML = '';
        reasons.forEach(r => {
            let li = document.createElement('li');
            li.textContent = r;
            listEl.appendChild(li);
        });

        const riskLevel = getRiskLevel(score);
        const preview = jobText.trim().substring(0, 30);
        updateHistory({
            textPreview: preview,
            fullText: jobText,
            riskScore: score,
            riskLevel: riskLevel,
            date: new Date().toLocaleTimeString()
        });
        updateStats();
    }

    function resetInput() {
        document.getElementById('jobInput').value = '';
        document.getElementById('riskPercent').innerText = '0%';
        document.getElementById('riskGaugeFill').style.width = '0%';
        document.getElementById('reasonsList').innerHTML = '<li>👆 paste a job offer and analyze</li>';
    }

    // Event listeners
    document.getElementById('analyzeBtn').addEventListener('click', () => {
        const jobText = document.getElementById('jobInput').value;
        if (!jobText.trim()) {
            alert('Please enter some job description');
            return;
        }
        const { score, reasons } = analyzeRisk(jobText);
        displayResults(score, reasons, jobText);
    });

    document.getElementById('resetBtn').addEventListener('click', resetInput);

    // Initialize
    renderHistory();
    updateStats();

    // Test cases exposed globally
    window.demoTestCases = [
        "URGENT HIRING! Work from home, no experience needed, earn 80k per month. Contact john@gmail.com for registration fee of ₹500.",
        "Software developer at Microsoft India, 5+ years experience required, salary 25LPA. Apply with resume to careers@microsoft.com",
        "Mystery shopper needed, earn 1 lakh/week, just send ₹1000 as security deposit to Western Union.",
        "Internship opportunity at local startup, stipend 5k/month, interested mail to hr@startup.in"
    ];
});