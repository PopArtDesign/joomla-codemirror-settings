<?php

declare(strict_types=1);

namespace Joomla\Plugin\System\CodeMirrorSettings\Extension;

use Joomla\CMS\Document\HtmlDocument;
use Joomla\CMS\Plugin\CMSPlugin;
use Joomla\Event\SubscriberInterface;

// phpcs:disable PSR1.Files.SideEffects
\defined('_JEXEC') or die;
// phpcs:enable PSR1.Files.SideEffects

final class CodeMirrorSettings extends CMSPlugin implements SubscriberInterface
{
    /**
     * Load the language file on instantiation.
     *
     * @var boolean
     */
    protected $autoloadLanguage = true;

    public static function getSubscribedEvents(): array
    {
        return [
            'onBeforeCompileHead' => 'onBeforeCompileHead',
        ];
    }

    /**
     * Attach the settings module and pass the plugin parameters to the browser.
     */
    public function onBeforeCompileHead(): void
    {
        $app = $this->getApplication();

        if ($app === null || !$app->getDocument() instanceof HtmlDocument) {
            return;
        }

        $doc = $app->getDocument();

        // CodeMirror editors only exist in the administration area.
        if (!$app->isClient('administrator')) {
            return;
        }

        $wa = $doc->getWebAssetManager();

        $wa->registerAndUseStyle(
            'plg_system_codemirror_settings',
            'media/plg_system_codemirror_settings/css/codemirror-settings.css'
        );

        $wa->registerAndUseScript(
            'plg_system_codemirror_settings',
            'media/plg_system_codemirror_settings/js/codemirror-settings.js',
            [],
            ['type' => 'module']
        );

        $doc->addScriptOptions('plg_system_codemirror_settings', (array) $this->params->toArray());
    }
}
