<?php

declare(strict_types=1);

namespace Drupal\views_ajax_scroll_guard\Form;

use Drupal\Core\Form\ConfigFormBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * Configure Views AJAX Scroll Guard settings.
 */
final class SettingsForm extends ConfigFormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId(): string {
    return 'views_ajax_scroll_guard_settings';
  }

  /**
   * {@inheritdoc}
   */
  protected function getEditableConfigNames(): array {
    return ['views_ajax_scroll_guard.settings'];
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state): array {
    $config = $this->config('views_ajax_scroll_guard.settings');

    $form['mode'] = [
      '#type' => 'radios',
      '#title' => $this->t('Scroll behavior during Views AJAX updates'),
      '#default_value' => $config->get('mode') ?? 'keep_position',
      '#options' => [
        'keep_position' => $this->t('Keep exact scroll position (Recommended)'),
        'disable_completely' => $this->t('Disable scroll completely'),
        'scroll_if_out_of_view' => $this->t('Keep position on filters, scroll to View top on pagination if out of view'),
      ],
      '#description' => $this->t('Controls how the viewport behaves when exposed filters, auto-submit forms, or pagers update via AJAX.'),
    ];

    $form['scroll_offset'] = [
      '#type' => 'number',
      '#title' => $this->t('Additional top offset (px)'),
      '#default_value' => $config->get('scroll_offset') ?? 24,
      '#min' => 0,
      '#max' => 500,
      '#description' => $this->t('Extra spacing above the View container when scrolling back into view (Drupal toolbar height is accounted for automatically).'),
      '#states' => [
        'visible' => [
          ':input[name="mode"]' => ['value' => 'scroll_if_out_of_view'],
        ],
      ],
    ];

    return parent::buildForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state): void {
    $this->config('views_ajax_scroll_guard.settings')
      ->set('mode', (string) $form_state->getValue('mode'))
      ->set('scroll_offset', (int) $form_state->getValue('scroll_offset'))
      ->save();

    parent::submitForm($form, $form_state);
  }

}
