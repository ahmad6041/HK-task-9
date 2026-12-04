document.addEventListener('DOMContentLoaded', () => {
      document.getElementById('footer-year').textContent = new Date().getFullYear();

      /* ----------------------------------------------------------------------
         1. Curated 10-Item FAQ Dataset (General, Services, Pricing, Support)
         ---------------------------------------------------------------------- */
      const FAQ_DATA = [
        // GENERAL (3)
        {
          id: 'faq-1',
          category: 'General',
          question: 'What is CloudPulse and how does it help modern teams?',
          answer:
            'CloudPulse is an all-in-one cloud workspace and analytics platform designed to help product, engineering, and operations teams deploy projects, monitor real-time telemetry, and collaborate securely from a single unified dashboard.'
        },
        {
          id: 'faq-2',
          category: 'General',
          question: 'How do I create an account and set up my first workspace?',
          answer:
            'Click Get Started on our homepage, enter your work email address, and verify your account. Once signed in, our guided onboarding wizard walks you through creating a workspace, inviting teammates, and connecting your first project in under three minutes.'
        },
        {
          id: 'faq-3',
          category: 'General',
          question: 'Is my organization’s data encrypted and compliant with privacy standards?',
          answer:
            'Yes. All workspace data is encrypted in transit using TLS 1.3 and at rest using AES-256 encryption. CloudPulse undergoes annual SOC 2 Type II audits and offers GDPR-compliant data residency regions in North America and Europe.'
        },

        // SERVICES (3)
        {
          id: 'faq-4',
          category: 'Services',
          question: 'Can I integrate CloudPulse with our existing GitHub, Slack, and CI/CD tools?',
          answer:
            'Absolutely. CloudPulse includes native one-click integrations for GitHub, GitLab, Slack, Jira, Datadog, and AWS, plus a comprehensive REST and GraphQL API with webhooks for custom automation workflows.'
        },
        {
          id: 'faq-5',
          category: 'Services',
          question: 'Does CloudPulse support custom domains and automated SSL certificates?',
          answer:
            'Yes. Standard and Premium workspaces allow you to map custom domains to your hosted portals and dashboards. Free TLS/SSL certificates are provisioned and renewed automatically with zero manual configuration.'
        },
        {
          id: 'faq-6',
          category: 'Services',
          question: 'How do automated daily backups and snapshot restorations work?',
          answer:
            'CloudPulse automatically captures encrypted daily snapshots of your workspace configurations and databases. You can browse point-in-time recovery points and restore any snapshot with a single click—retained for 7, 30, or 365 days depending on your plan.'
        },

        // PRICING (2)
        {
          id: 'faq-7',
          category: 'Pricing',
          question: 'Is there a free trial available before committing to a paid plan?',
          answer:
            'Yes! Every new CloudPulse workspace includes a full-featured 14-day free trial with no credit card required upfront. You can test team collaboration, analytics exports, and API workflows before choosing a subscription tier.'
        },
        {
          id: 'faq-8',
          category: 'Pricing',
          question: 'Can I switch between Monthly and Yearly billing or upgrade anytime?',
          answer:
            'You can switch plans or toggle between Monthly and Yearly billing anytime in your Billing settings. Choosing annual billing saves 20% immediately, and mid-cycle plan upgrades are automatically prorated.'
        },

        // SUPPORT (2)
        {
          id: 'faq-9',
          category: 'Support',
          question: 'What customer support channels and response SLAs are included?',
          answer:
            'Basic plans include standard email support with a 24-hour response SLA. Standard plans unlock priority live chat and email support within 4 hours, while Premium customers receive 24/7 dedicated Slack and phone engineering support.'
        },
        {
          id: 'faq-10',
          category: 'Support',
          question: 'Do you provide onboarding assistance for migrating from another platform?',
          answer:
            'Yes. Our solutions engineering team offers guided migration checklists, automated CSV/JSON importers, and hands-on architecture reviews to ensure a smooth, zero-downtime transition from legacy tools.'
        }
      ];

      /* ----------------------------------------------------------------------
         2. Application State & DOM References
         ---------------------------------------------------------------------- */
      let activeCategory = 'All';
      let searchQuery = '';
      let openFaqId = 'faq-1'; // First question expanded by default for immediate clarity

      const searchInput = document.getElementById('faq-search-input');
      const searchClearBtn = document.getElementById('search-clear-btn');
      const searchStatus = document.getElementById('search-status');
      const categoryButtons = document.querySelectorAll('.category-btn');
      const faqList = document.getElementById('faq-list');
      const emptyState = document.getElementById('empty-state');
      const emptyDesc = document.getElementById('empty-desc');
      const resetFiltersBtn = document.getElementById('reset-filters-btn');

      /* ----------------------------------------------------------------------
         3. Safe HTML Escaping & Regex Keyword Highlighting Utilities
         ---------------------------------------------------------------------- */
      function escapeHTML(str) {
        return str
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function escapeRegExp(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }

      /**
       * Safely highlights matching search keywords using <mark> without
       * injecting raw HTML from user input.
       */
      function highlightKeyword(rawText, query) {
        const safeText = escapeHTML(rawText);
        const trimmedQuery = query.trim();
        if (!trimmedQuery) return safeText;

        const regex = new RegExp(`(${escapeRegExp(trimmedQuery)})`, 'gi');
        return safeText.replace(regex, '<mark class="search-highlight">$1</mark>');
      }

      /* ----------------------------------------------------------------------
         4. Update Dynamic Category Counts
         ---------------------------------------------------------------------- */
      function updateCategoryCounts() {
        const categories = ['All', 'General', 'Services', 'Pricing', 'Support'];
        categories.forEach((cat) => {
          const badge = document.querySelector(`[data-count="${cat}"]`);
          if (!badge) return;
          const count =
            cat === 'All'
              ? FAQ_DATA.length
              : FAQ_DATA.filter((item) => item.category === cat).length;
          badge.textContent = count;
        });
      }

      /* ----------------------------------------------------------------------
         5. Filter & Render FAQ Accordion Items
         ---------------------------------------------------------------------- */
      function getFilteredFaqs() {
        const normalizedQuery = searchQuery.trim().toLowerCase();

        return FAQ_DATA.filter((item) => {
          const matchesCategory =
            activeCategory === 'All' || item.category === activeCategory;
          if (!matchesCategory) return false;

          if (!normalizedQuery) return true;

          const inQuestion = item.question.toLowerCase().includes(normalizedQuery);
          const inAnswer = item.answer.toLowerCase().includes(normalizedQuery);
          return inQuestion || inAnswer;
        });
      }

      function renderFaqList() {
        const filtered = getFilteredFaqs();
        const total = FAQ_DATA.length;
        const trimmedQuery = searchQuery.trim();

        // Update Real-Time Result Status Text
        if (trimmedQuery && activeCategory !== 'All') {
          searchStatus.textContent = `Showing ${filtered.length} of ${total} questions in "${activeCategory}" matching "${trimmedQuery}"`;
        } else if (trimmedQuery) {
          searchStatus.textContent = `Showing ${filtered.length} of ${total} questions matching "${trimmedQuery}"`;
        } else if (activeCategory !== 'All') {
          searchStatus.textContent = `Showing ${filtered.length} of ${total} questions in "${activeCategory}"`;
        } else {
          searchStatus.textContent = `Showing ${filtered.length} of ${total} questions`;
        }

        // Toggle Empty State if No Matches
        if (filtered.length === 0) {
          faqList.innerHTML = '';
          emptyState.classList.add('is-visible');
          emptyDesc.textContent = trimmedQuery
            ? `No questions matched "${trimmedQuery}"${activeCategory !== 'All' ? ` under ${activeCategory}` : ''}. Try a different keyword or reset filters.`
            : `No questions available in the ${activeCategory} category.`;
          return;
        }

        emptyState.classList.remove('is-visible');

        // Auto-expand first matched item when actively searching so highlighted answer is immediately visible
        if (trimmedQuery && !filtered.some((item) => item.id === openFaqId)) {
          openFaqId = filtered[0].id;
        }

        faqList.innerHTML = filtered
          .map((item) => {
            const isOpen = item.id === openFaqId;
            const highlightedQuestion = highlightKeyword(item.question, searchQuery);
            const highlightedAnswer = highlightKeyword(item.answer, searchQuery);

            return `
              <article class="faq-item ${isOpen ? 'is-open' : ''}" data-faq-id="${item.id}">
                <h3>
                  <button
                    type="button"
                    class="faq-question-btn"
                    id="btn-${item.id}"
                    aria-expanded="${isOpen}"
                    aria-controls="panel-${item.id}"
                  >
                    <span class="question-meta">
                      <span class="question-cat-tag">${escapeHTML(item.category)}</span>
                      <span class="question-text">${highlightedQuestion}</span>
                    </span>

                    <span class="faq-icon-badge" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <line class="plus-vertical" x1="12" y1="5" x2="12" y2="19"></line>
                      </svg>
                    </span>
                  </button>
                </h3>

                <div
                  id="panel-${item.id}"
                  class="faq-answer-panel"
                  role="region"
                  aria-labelledby="btn-${item.id}"
                >
                  <div class="faq-answer-inner">
                    <div class="faq-answer-body">
                      <p>${highlightedAnswer}</p>
                    </div>
                  </div>
                </div>
              </article>
            `;
          })
          .join('');
      }

      /* ----------------------------------------------------------------------
         6. Single-Open Accordion Toggle Logic (Click & Keyboard Navigation)
         ---------------------------------------------------------------------- */
      function toggleAccordionItem(clickedId) {
        // Clicking the currently open item collapses it; clicking a closed item opens it and closes any previous item
        openFaqId = openFaqId === clickedId ? null : clickedId;

        const allItems = faqList.querySelectorAll('.faq-item');
        allItems.forEach((article) => {
          const itemId = article.dataset.faqId;
          const btn = article.querySelector('.faq-question-btn');
          const shouldOpen = itemId === openFaqId;

          article.classList.toggle('is-open', shouldOpen);
          if (btn) {
            btn.setAttribute('aria-expanded', String(shouldOpen));
          }
        });
      }

      // Event Delegation on FAQ List
      faqList.addEventListener('click', (event) => {
        const button = event.target.closest('.faq-question-btn');
        if (!button) return;

        const article = button.closest('.faq-item');
        if (article) {
          toggleAccordionItem(article.dataset.faqId);
        }
      });

      // Accessible Keyboard Navigation (ArrowUp, ArrowDown, Home, End between FAQ headers)
      faqList.addEventListener('keydown', (event) => {
        const currentBtn = event.target.closest('.faq-question-btn');
        if (!currentBtn) return;

        const buttons = Array.from(faqList.querySelectorAll('.faq-question-btn'));
        const currentIndex = buttons.indexOf(currentBtn);
        if (currentIndex === -1) return;

        let targetIndex = null;
        if (event.key === 'ArrowDown') {
          targetIndex = (currentIndex + 1) % buttons.length;
        } else if (event.key === 'ArrowUp') {
          targetIndex = (currentIndex - 1 + buttons.length) % buttons.length;
        } else if (event.key === 'Home') {
          targetIndex = 0;
        } else if (event.key === 'End') {
          targetIndex = buttons.length - 1;
        }

        if (targetIndex !== null) {
          event.preventDefault();
          buttons[targetIndex].focus();
        }
      });

      /* ----------------------------------------------------------------------
         7. Live Search Input, Clear ('X') Button & Category Pill Listeners
         ---------------------------------------------------------------------- */
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value;
        searchClearBtn.classList.toggle('is-visible', searchQuery.length > 0);
        renderFaqList();
      });

      searchClearBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        searchClearBtn.classList.remove('is-visible');
        renderFaqList();
        searchInput.focus();
      });

      categoryButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const selectedCategory = btn.dataset.category;
          if (selectedCategory === activeCategory) return;

          activeCategory = selectedCategory;
          categoryButtons.forEach((pill) => {
            const isSelected = pill.dataset.category === activeCategory;
            pill.classList.toggle('is-active', isSelected);
            pill.setAttribute('aria-pressed', String(isSelected));
          });

          renderFaqList();
        });
      });

      // Reset Filters from Empty State
      resetFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        searchClearBtn.classList.remove('is-visible');
        activeCategory = 'All';
        openFaqId = 'faq-1';

        categoryButtons.forEach((pill) => {
          const isAll = pill.dataset.category === 'All';
          pill.classList.toggle('is-active', isAll);
          pill.setAttribute('aria-pressed', String(isAll));
        });

        renderFaqList();
        searchInput.focus();
      });

      // Initial Render
      updateCategoryCounts();
      renderFaqList();
    });