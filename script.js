/**
 * Roshni Audit Insights — Interactivity & UI Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    initSecurityLock();
    initProgressBar();
    initCopyPrompt();
    initMetricCounters();
    initNavHighlight();
    initSearch();
});

/* --------------------------------------------------------------------------
   1. Scroll Progress Bar
   -------------------------------------------------------------------------- */
function initProgressBar() {
    const progressBar = document.getElementById('progress-bar');
    window.addEventListener('scroll', () => {
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        if (progressBar) {
            progressBar.style.width = scrolled + '%';
        }
    });
}

/* --------------------------------------------------------------------------
   2. One-Click Copy Prompt
   -------------------------------------------------------------------------- */
function initCopyPrompt() {
    const copyBtn = document.getElementById('copy-btn');
    const copyBtnText = document.getElementById('copy-btn-text');
    const promptText = document.getElementById('prompt-text');
    const toast = document.getElementById('toast');

    if (!copyBtn || !promptText) return;

    copyBtn.addEventListener('click', async () => {
        const textToCopy = promptText.innerText;

        try {
            await navigator.clipboard.writeText(textToCopy);
            showToast('মেসেজটি সফলভাবে কপি হয়েছে!');

            // Visual Button Feedback
            if (copyBtnText) copyBtnText.innerText = 'কপি হয়েছে!';
            copyBtn.style.background = '#047857';

            setTimeout(() => {
                if (copyBtnText) copyBtnText.innerText = 'কপি করুন';
                copyBtn.style.background = '';
            }, 2500);
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = textToCopy;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);

            showToast('মেসেজটি কপি হয়েছে!');
        }
    });
}

function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.innerText = message;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

/* --------------------------------------------------------------------------
   3. Animated Metric Counters
   -------------------------------------------------------------------------- */
function initMetricCounters() {
    const counterElements = document.querySelectorAll('.metric-value[data-target]');

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-target'), 10);
                const suffix = el.innerText.replace(/[0-9০-৯,]/g, '');

                animateValue(el, 0, target, 1500, suffix);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    counterElements.forEach(el => observer.observe(el));
}

function animateValue(obj, start, end, duration, suffix = '') {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const currentVal = Math.floor(progress * (end - start) + start);

        obj.innerText = formatBengaliNumber(currentVal) + suffix;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function formatBengaliNumber(num) {
    const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const formatted = num.toLocaleString('en-US'); // Add commas first
    return formatted.replace(/[0-9]/g, digit => bengaliDigits[digit]);
}

/* --------------------------------------------------------------------------
   4. Navigation Active State on Scroll (Continuous - No Gaps)
   -------------------------------------------------------------------------- */
function initNavHighlight() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = Array.from(navLinks).map(link => {
        const id = link.getAttribute('href').replace('#', '');
        return document.getElementById(id);
    }).filter(Boolean);

    function onScroll() {
        const scrollPosition = window.scrollY + 140; // Header offset threshold
        let currentSectionId = sections[0] ? sections[0].id : '';

        for (let i = 0; i < sections.length; i++) {
            const section = sections[i];
            if (scrollPosition >= section.offsetTop) {
                currentSectionId = section.id;
            }
        }

        navLinks.forEach(link => {
            const targetId = link.getAttribute('href').replace('#', '');
            if (targetId === currentSectionId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // Run on initial load
}

/* --------------------------------------------------------------------------
   5. Interactive Search Filter Modal
   -------------------------------------------------------------------------- */
function initSearch() {
    const searchToggle = document.getElementById('search-toggle');
    const searchModal = document.getElementById('search-modal');
    const searchClose = document.getElementById('search-close');
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');

    if (!searchToggle || !searchModal) return;

    searchToggle.addEventListener('click', () => {
        searchModal.classList.remove('hidden');
        searchInput.focus();
    });

    searchClose.addEventListener('click', () => {
        searchModal.classList.add('hidden');
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !searchModal.classList.contains('hidden')) {
            searchModal.classList.add('hidden');
        }
    });

    // Collect searchable content
    const searchableItems = [];
    document.querySelectorAll('.feature-card, .security-card, tbody tr, .section-header, .conclusion-card').forEach(el => {
        const titleEl = el.querySelector('h2, h3, h4, th, td strong, .stamp-name');
        const textContent = el.innerText;
        if (titleEl && textContent) {
            searchableItems.push({
                element: el,
                title: titleEl.innerText.trim(),
                text: textContent.replace(/\s+/g, ' ').trim()
            });
        }
    });

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        searchResults.innerHTML = '';

        if (query.length < 2) return;

        const matches = searchableItems.filter(item => item.text.toLowerCase().includes(query)).slice(0, 6);

        if (matches.length === 0) {
            searchResults.innerHTML = `<div class="search-item"><span class="search-item-title">কোনো তথ্য পাওয়া যায়নি</span></div>`;
            return;
        }

        matches.forEach(match => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'search-item';

            const snippet = match.text.substring(0, 100) + '...';

            itemDiv.innerHTML = `
                <div class="search-item-title">${escapeHTML(match.title)}</div>
                <div class="search-item-snippet">${escapeHTML(snippet)}</div>
            `;

            itemDiv.addEventListener('click', () => {
                searchModal.classList.add('hidden');
                match.element.scrollIntoView({ behavior: 'smooth', block: 'center' });

                // Flash animation on match element
                match.element.style.transition = 'outline 0.3s ease';
                match.element.style.outline = '3px solid var(--accent-emerald)';
                setTimeout(() => {
                    match.element.style.outline = '';
                }, 2000);
            });

            searchResults.appendChild(itemDiv);
        });
    });
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g,
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

/* --------------------------------------------------------------------------
   6. Security Password Lock & Anti-Tamper System
   -------------------------------------------------------------------------- */
const AUDIT_PASS = 'roshni26';

function initSecurityLock() {
    const lockScreen = document.getElementById('lock-screen');
    const lockForm = document.getElementById('lock-form');
    const passInput = document.getElementById('lock-pass-input');
    const errorMsg = document.getElementById('lock-error');
    const togglePassBtn = document.getElementById('toggle-pass-btn');

    // Check Session Lock State
    if (sessionStorage.getItem('roshni_audit_unlocked') === 'true') {
        document.body.classList.add('unlocked');
    } else {
        document.body.classList.remove('unlocked');
    }

    // Password Visibility Toggle
    if (togglePassBtn && passInput) {
        togglePassBtn.addEventListener('click', () => {
            if (passInput.type === 'password') {
                passInput.type = 'text';
            } else {
                passInput.type = 'password';
            }
        });
    }

    // Submit Password Verification
    if (lockForm && passInput) {
        lockForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = passInput.value.trim();
            if (val === AUDIT_PASS) {
                document.body.classList.add('unlocked');
                sessionStorage.setItem('roshni_audit_unlocked', 'true');
                if (errorMsg) errorMsg.classList.add('hidden');
            } else {
                if (errorMsg) {
                    errorMsg.classList.remove('hidden');
                    passInput.classList.add('shake');
                    setTimeout(() => passInput.classList.remove('shake'), 400);
                }
            }
        });
    }

    // Anti-Inspect & Anti-Adblock Tamper Protection
    // If someone deletes #lock-screen element via DevTools while body is not unlocked
    const tamperObserver = new MutationObserver(() => {
        if (!document.body.classList.contains('unlocked')) {
            const lockElem = document.getElementById('lock-screen');
            if (!lockElem) {
                document.body.innerHTML = `
                    <div style="background:#0F172A;color:#EF4444;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:sans-serif;text-align:center;padding:20px;">
                        <h1 style="font-size:2rem;margin-bottom:12px;">⚠️ সিকিউরিটি অ্যালার্ট</h1>
                        <p style="font-size:1.1rem;color:#94A3B8;max-width:500px;">লক স্ক্রিন মুছে ফেলার চেষ্টা (Inspect Element / Blocking) শনাক্ত করা হয়েছে। সঠিক পাসওয়ার্ড দিয়ে অ্যাক্সেস করুন।</p>
                        <button onclick="location.reload()" style="margin-top:20px;padding:10px 20px;background:#059669;color:#fff;border:none;border-radius:8px;font-weight:bold;cursor:pointer;">রিফ্রেশ করুন</button>
                    </div>
                `;
            }
        }
    });

    tamperObserver.observe(document.body, { childList: true, subtree: true });
}
