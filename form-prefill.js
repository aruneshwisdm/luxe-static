/**
 * LUXE Contact Form URL Parameter Prefill
 * Reads query params and pre-selects form fields + updates summary card.
 *
 * Supported params:
 *   ?source=featured_hotels
 *   &plan=signature
 *   &destination=maldives
 *   &experience=yacht-charter
 *   &hotel=four-seasons-maldives
 *
 * Usage:
 * - Place before </body> on the Contact page
 * - Form selects must have data-luxe-field="plan|destination|experience" attributes
 * - Hidden inputs must have name="source", name="hotel_slug", name="page_path"
 * - Summary card element: .luxe-form-summary
 */
(function () {
  'use strict';

  var PARAM_KEYS = ['source', 'plan', 'destination', 'experience', 'hotel'];

  var params = new URLSearchParams(window.location.search);

  // Exit early if no relevant params
  var hasParams = PARAM_KEYS.some(function (key) {
    return params.has(key);
  });
  if (!hasParams) return;

  /**
   * Set a <select> element's value by matching option text or value (slug).
   * Webflow selects use option value or visible text.
   */
  function setSelectValue(fieldName, paramValue) {
    if (!paramValue) return false;

    var select = document.querySelector(
      'select[data-luxe-field="' + fieldName + '"]'
    );
    if (!select) return false;

    var slug = paramValue.toLowerCase().replace(/\s+/g, '-');
    var options = select.options;
    var matched = false;

    for (var i = 0; i < options.length; i++) {
      var optVal = options[i].value.toLowerCase().replace(/\s+/g, '-');
      var optText = options[i].textContent.toLowerCase().replace(/\s+/g, '-');

      if (optVal === slug || optText === slug || optVal === paramValue || optText === paramValue) {
        select.selectedIndex = i;
        matched = true;
        break;
      }
    }

    // Trigger change event for Webflow form logic
    if (matched) {
      var event = new Event('change', { bubbles: true });
      select.dispatchEvent(event);
    }

    return matched;
  }

  /**
   * Set a hidden input value.
   */
  function setHiddenField(name, value) {
    if (!value) return;
    var input = document.querySelector('input[name="' + name + '"]');
    if (input) {
      input.value = value;
    }
  }

  // Prefill form selects
  setSelectValue('plan', params.get('plan'));
  setSelectValue('destination', params.get('destination'));
  setSelectValue('experience', params.get('experience'));

  // Set hidden fields
  setHiddenField('source', params.get('source'));
  setHiddenField('hotel_slug', params.get('hotel'));
  setHiddenField('page_path', window.location.pathname);

  /**
   * Update summary card with selected values.
   * Shows a formatted string like "Maldives  •  Inner Circle  •  Yacht Charter"
   */
  function updateSummary() {
    var summaryEl = document.querySelector('.luxe-form-summary');
    if (!summaryEl) return;

    var parts = [];

    var dest = params.get('destination');
    if (dest) parts.push(formatSlug(dest));

    var plan = params.get('plan');
    if (plan) parts.push(formatSlug(plan));

    var exp = params.get('experience');
    if (exp) parts.push(formatSlug(exp));

    var hotel = params.get('hotel');
    if (hotel) parts.push(formatSlug(hotel));

    if (parts.length > 0) {
      summaryEl.textContent = parts.join('  \u2022  ');
      summaryEl.style.display = '';
    } else {
      summaryEl.style.display = 'none';
    }
  }

  /**
   * Convert slug to title case: "four-seasons-maldives" → "Four Seasons Maldives"
   */
  function formatSlug(slug) {
    return slug
      .replace(/-/g, ' ')
      .replace(/\b\w/g, function (c) {
        return c.toUpperCase();
      });
  }

  updateSummary();
})();
