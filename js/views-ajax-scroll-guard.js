/**
 * @file
 * Preserves scroll position and container height during Views AJAX updates.
 */

(function (Drupal, drupalSettings) {
  let savedScrollY = null;
  let activeView = null;
  let isPagerTrigger = false;
  const lockedContainers = new Map();

  function getSettings() {
    return (
      (drupalSettings && drupalSettings.viewsAjaxScrollGuard) || {
        mode: 'keep_position',
        scrollOffset: 24,
      }
    );
  }

  function disableViewsScroll() {
    if (Drupal.AjaxCommands && Drupal.AjaxCommands.prototype.viewsScrollTop) {
      Drupal.AjaxCommands.prototype.viewsScrollTop = function () {};
    }
  }

  function getToolbarOffset() {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(
      '--drupal-displace-offset-top',
    );
    const parsed = parseFloat(raw);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  if (Drupal.Ajax && !Drupal.Ajax.prototype.viewsScrollGuardPatched) {
    const originalBeforeSend = Drupal.Ajax.prototype.beforeSend;

    Drupal.Ajax.prototype.beforeSend = function (...args) {
      const element = this.element;
      const url = this.options && this.options.url ? this.options.url : '';
      const isViewsAjax =
        (element &&
          (element.closest('.views-exposed-form') ||
            element.closest('.view'))) ||
        url.indexOf('/views/ajax') !== -1;

      if (isViewsAjax) {
        const settings = getSettings();
        isPagerTrigger = Boolean(element && element.closest('.pager'));
        activeView = element ? element.closest('.view') : null;

        if (settings.mode !== 'disable_completely') {
          savedScrollY = window.scrollY;

          document.querySelectorAll('.view').forEach((viewEl) => {
            const height = viewEl.offsetHeight;
            if (height > 0) {
              lockedContainers.set(viewEl, viewEl.style.minHeight);
              viewEl.style.minHeight = `${height}px`;
            }
          });
        }
      }

      if (originalBeforeSend) {
        originalBeforeSend.apply(this, args);
      }
    };

    Drupal.Ajax.prototype.viewsScrollGuardPatched = true;
  }

  disableViewsScroll();

  Drupal.behaviors.viewsAjaxScrollGuard = {
    attach() {
      disableViewsScroll();

      if (savedScrollY !== null) {
        const settings = getSettings();
        const targetY = savedScrollY;
        const viewToScroll = activeView;
        const shouldScrollToView =
          settings.mode === 'scroll_if_out_of_view' && isPagerTrigger;

        savedScrollY = null;
        activeView = null;
        isPagerTrigger = false;

        requestAnimationFrame(() => {
          lockedContainers.forEach((prevMinHeight, viewEl) => {
            if (document.body.contains(viewEl)) {
              viewEl.style.minHeight = prevMinHeight;
            }
          });
          lockedContainers.clear();

          if (shouldScrollToView && viewToScroll) {
            const rect = viewToScroll.getBoundingClientRect();
            const offset = getToolbarOffset() + (settings.scrollOffset || 0);
            if (rect.top < offset) {
              const top = window.scrollY + rect.top - offset;
              window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
              return;
            }
          }

          window.scrollTo({ top: targetY, behavior: 'instant' });
        });
      }
    },
  };
})(Drupal, drupalSettings);
