<?php

/**
 * CodeMirror Settings - restores the editor options that Joomla 5/6 dropped
 * with the move from CodeMirror 5 to CodeMirror 6.
 *
 * @license GPL-2.0-or-later
 */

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

        // Only pages that can actually hold an editor: administration, or front-end editing.
        if ($app->isClient('site') && !$this->shouldLoadOnSite($doc)) {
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

    /**
     * On the front end the editor is only present on form/edit views.
     */
    private function shouldLoadOnSite(HtmlDocument $doc): bool
    {
        $option = $this->getApplication()->getInput()->getCmd('option', '');

        return \in_array($option, ['com_content', 'com_users', 'com_config', 'com_categories'], true);
    }
}
