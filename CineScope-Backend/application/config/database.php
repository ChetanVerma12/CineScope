<?php
defined('BASEPATH') OR exit('No direct script access allowed');

$active_group = 'default';
$query_builder = TRUE;

$db['default'] = array(
    'dsn'          => '',
    'hostname'     => getenv('DB_HOST'),
    'username'     => getenv('DB_USER'),
    'password'     => getenv('DB_PASS'),
    'database'     => getenv('DB_NAME'),
    'dbdriver'     => 'mysqli',
    'dbprefix'     => '',
    'pconnect'     => FALSE,
    'db_debug'     => (ENVIRONMENT !== 'production'),
    'cache_on'     => FALSE,
    'cachedir'     => '',
    'port'         => (int) getenv('DB_PORT'),
    'char_set'     => 'utf8mb4',
    'dbcollat'     => 'utf8mb4_unicode_ci',
    'encrypt'      => array(
        'ssl_ca' => APPPATH . 'config/certs/isrgrootx1.pem'
    ),
    'compress'     => FALSE,
    'stricton'     => FALSE,
    'failover'     => array(),
    'save_queries' => TRUE
);
