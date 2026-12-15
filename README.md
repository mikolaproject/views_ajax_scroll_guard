# Views AJAX Scroll Guard

Prevents unexpected viewport jumps, focus loss, and layout collapse when using
Views AJAX exposed filters, auto-submit forms (such as Better Exposed Filters),
or pagers.

## Problem

By default, Drupal Views triggers the `viewsScrollTop` AJAX command whenever a
View updates, forcing the browser to jump back to the top of the `.view`
container. Additionally, when filtered results shrink the height of the results
list, the page collapses and forces sticky sidebars or the viewport to jump
erratically.

## Features

- **Keep exact scroll position (Recommended):** Captures `window.scrollY` and
  temporarily locks `.view` container `min-height` before DOM replacement,
  restoring the exact scroll position once `Drupal.behaviors` re-attach.
- **Disable scroll completely:** Overrides
  `Drupal.AjaxCommands.prototype.viewsScrollTop` without locking container
  heights.
- **Smart pagination scroll:** Keeps the viewport still when interacting with
  exposed filters, while smoothly scrolling to the top of the View (accounting
  for `--drupal-displace-offset-top` and an optional custom offset) only when
  switching pager pages if the View header has scrolled out of view.
- **Zero jQuery:** Built with pure vanilla JavaScript and standard Drupal core
  AJAX APIs.

## How It Works

1. Overrides the core `Drupal.AjaxCommands.prototype.viewsScrollTop` command to
   prevent forced scrolling to the top of the View container.
2. Hooks into `Drupal.Ajax.prototype.beforeSend` to capture the exact
   `window.scrollY` coordinate and temporarily lock the `min-height` of `.view`
   containers before DOM replacement.
3. Restores the exact scroll position and releases container height locks after
   `Drupal.behaviors` re-attach.

## Requirements

- Drupal 10.3+, 11, or 12
- Core Views module

## Installation

Install as you would normally install a contributed Drupal module:

```bash
composer require drupal/views_ajax_scroll_guard
drush en views_ajax_scroll_guard
```

### Configuration

1. Go to **Administration » Configuration » User interface »
   Views AJAX Scroll Guard**
   (`/admin/config/user-interface/views-ajax-scroll-guard`).
2. Choose one of the three scroll behavior modes:
   - **Keep exact scroll position** (default)
   - **Disable scroll completely**
   - **Keep position on filters, scroll to View top on pagination
     if out of view**
3. Optionally set the **Additional top offset (px)** when using smart
   pagination scrolling.
4. Ensure **Use AJAX** is enabled in your View's **Advanced** settings.
