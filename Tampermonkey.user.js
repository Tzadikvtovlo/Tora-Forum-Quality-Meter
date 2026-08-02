// ==UserScript==
// @name         מד-איכות לפורום לתורה
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  מוסיף מד איכות (יחס תודות/הודעות) לחלונית פרופיל משתמש
// @author       צדיק וטוב לו וההודי של gemini נטפרי
// @match        https://tora-forum.co.il/*
// @updateURL    https://raw.githubusercontent.com/Tzadikvtovlo/Tora-Forum-Quality-Meter/main/Tampermonkey.user.js
// @downloadURL  https://raw.githubusercontent.com/Tzadikvtovlo/Tora-Forum-Quality-Meter/main/Tampermonkey.user.js
// @icon         https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://tora-forum.co.il&size=128
// @grant        none
// @connect      https://tora-forum.co.il/*
// ==/UserScript==

(function() {
    'use strict';

    function addQualityMeter(tooltip) {
        // מונע הוספה כפולה במקרה של ריחוף חוזר
        if (tooltip.querySelector('.quality-meter-added')) return;

        let messages = 0;
        let likes = 0;
        let foundStats = false;

        // חיפוש בשורות הנתונים בתוך הפופ-אפ
        const pairs = tooltip.querySelectorAll('dl');
        pairs.forEach(dl => {
            const dt = dl.querySelector('dt');
            const dd = dl.querySelector('dd');

            if (dt && dd) {
                const label = dt.textContent.trim();
                // ניקוי פסיקים מנתונים מספריים (כמו 1,500) כדי לאפשר המרה למספר שלם
                const value = parseInt(dd.textContent.replace(/,/g, '').trim(), 10);

                if (label.includes('הודעות')) {
                    messages = value;
                    foundStats = true;
                } else if (label.includes('תודות')) {
                    likes = value;
                }
            }
        });

        // חישוב המדד רק אם נמצאו הודעות (למניעת חלוקה באפס)
        if (foundStats && messages > 0) {
            const ratio = (likes / messages).toFixed(2);

            // יצירת האלמנט החדש
            const meterDl = document.createElement('dl');
            meterDl.className = 'pairs pairs--rows pairs--rows--centered quality-meter-added';
            // אפשר לשחק עם ה-CSS כאן כדי להבליט את הנתון
            meterDl.style.color = '#2c7a2c';
            meterDl.style.fontWeight = 'bold';

            const meterDt = document.createElement('dt');
            meterDt.textContent = 'מד איכות';

            const meterDd = document.createElement('dd');
            meterDd.textContent = ratio;

            meterDl.appendChild(meterDt);
            meterDl.appendChild(meterDd);

            // איתור המיכל שאליו יש להזריק את הנתון
            const statsContainer = tooltip.querySelector('.memberTooltip-stats') || tooltip.querySelector('.tooltip-content');

            if (statsContainer) {
                statsContainer.appendChild(meterDl);
            } else {
                // גיבוי - הוספה בסוף האלמנט
                tooltip.appendChild(meterDl);
            }
        }
    }

    // מאזין לשינויים ב-DOM כדי לתפוס את יצירת הפופ-אפ
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    // בדיקה האם האלמנט שנוסף הוא Tooltip
                    if (node.matches('.tooltip, .memberTooltip, .menu')) {
                       setTimeout(() => addQualityMeter(node), 50);
                    } else if (node.querySelectorAll) {
                        const tooltips = node.querySelectorAll('.tooltip, .memberTooltip, .menu');
                        tooltips.forEach(t => setTimeout(() => addQualityMeter(t), 50));
                    }
                }
            });
        });
    });

    // התחלת האזנה על כל ה-Body
    observer.observe(document.body, { childList: true, subtree: true });
})();
