<?php

/**
 * CodeMirror Settings plugin service provider.
 *
 * @license GPL-2.0-or-later
 */

declare(strict_types=1);

use Joomla\CMS\Extension\PluginInterface;
use Joomla\CMS\Factory;
use Joomla\CMS\Plugin\PluginHelper;
use Joomla\DI\Container;
use Joomla\DI\ServiceProviderInterface;
use Joomla\Plugin\System\CodeMirrorSettings\Extension\CodeMirrorSettings;

return new class () implements ServiceProviderInterface {
    public function register(Container $container): void
    {
        $container->set(
            PluginInterface::class,
            function (Container $container) {
                $plugin = new CodeMirrorSettings(
                    (array) PluginHelper::getPlugin('system', 'codemirror_settings')
                );

                $plugin->setApplication(Factory::getApplication());

                return $plugin;
            }
        );
    }
};
