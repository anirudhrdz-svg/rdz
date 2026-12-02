<?php
/**
 * Plugin Name:       Three Headless
 * Description:       Turns WordPress into the dashboard for the Three by Eva front end: menu, masterclasses, locations, founders, journal, hero and site settings, served as one JSON feed, with automatic front-end rebuilds.
 * Version:           1.0.0
 * Requires at least: 6.2
 * Requires PHP:      8.0
 * Author:            Three by Eva
 * License:           GPL-2.0-or-later
 * Text Domain:       three-headless
 */

defined( 'ABSPATH' ) || exit;

final class Three_Headless {

	const VERSION  = '1.0.0';
	const OPTION   = 'three_headless';
	const NS       = 'three/v1';
	const CACHE    = 'three_headless_feed';
	const HOOK_EVT = 'three_headless_rebuild';

	/** Content types managed by this plugin. */
	public static function types() {
		return array(
			'tbe_dish'     => array( 'Dishes', 'Dish', 'dishes', 'dashicons-carrot' ),
			'tbe_class'    => array( 'Classes', 'Class', 'classes', 'dashicons-welcome-learn-more' ),
			'tbe_location' => array( 'Locations', 'Location', 'locations', 'dashicons-location' ),
			'tbe_person'   => array( 'Founders', 'Founder', 'founders', 'dashicons-groups' ),
			'tbe_story'    => array( 'Journal', 'Journal entry', 'journal', 'dashicons-format-aside' ),
		);
	}

	/** Field schema per content type. Each field is stored as post meta and exposed in REST. */
	public static function fields() {
		return array(
			'tbe_dish'     => array(
				'venue'       => array( 'select', 'Where it is served', array( 'market' => 'Time Out Market menu', 'villa' => 'Villa signature dish' ) ),
				'price'       => array( 'number', 'Price (AED)', 'Leave empty when the price is not published.' ),
				'subtitle'    => array( 'text', 'Subtitle', 'Signature dishes only, e.g. “A Symphony of Old and New”.' ),
				'description' => array( 'textarea', 'Description' ),
			),
			'tbe_class'    => array(
				'kind'        => array( 'select', 'Type', array( 'masterclass' => 'Masterclass', 'kids' => 'Kids class', 'past' => 'Past edition (gallery only)' ) ),
				'subtitle'    => array( 'text', 'Subtitle', 'e.g. “Maqloubeh Masterclass”.' ),
				'host'        => array( 'text', 'Led by' ),
				'ages'        => array( 'text', 'Ages', 'Kids classes only, e.g. “Ages 6–16”.' ),
				'booking_url' => array( 'url', 'Booking link', 'The Amelia booking page that shows live dates and seats.' ),
				'lede'        => array( 'textarea', 'Introduction' ),
				'learn'       => array( 'textarea', 'What you’ll learn', 'One per line: Heading | detail' ),
				'expect'      => array( 'textarea', 'What to expect', 'One per line.' ),
				'gallery'     => array( 'images', 'Gallery' ),
			),
			'tbe_location' => array(
				'kind_label'  => array( 'text', 'Label', 'e.g. “The villa”.' ),
				'address'     => array( 'text', 'Full address' ),
				'street'      => array( 'text', 'Street (for search engines)' ),
				'locality'    => array( 'text', 'City' ),
				'map_url'     => array( 'url', 'Map link' ),
				'phone'       => array( 'text', 'Telephone' ),
				'hours'       => array( 'textarea', 'Opening hours', 'One per line: Days | hours. Leave empty to show “Call or WhatsApp us for today’s hours”.' ),
				'hours_note'  => array( 'text', 'Hours note' ),
				'reserve_url' => array( 'url', 'Reservation link' ),
				'menu_link'   => array( 'url', 'Menu link (optional)' ),
			),
			'tbe_person'   => array(
				'role'        => array( 'text', 'Role', 'e.g. “The Visionary”.' ),
				'candid'      => array( 'image', 'Candid photo', 'Shown as a small inset beside the portrait.' ),
			),
			'tbe_story'    => array(
				'kind'        => array( 'text', 'Kind', 'e.g. Award, Film, Podcast.' ),
				'outlet'      => array( 'text', 'Publication' ),
				'url'         => array( 'url', 'Link' ),
				'alt_url'     => array( 'url', 'Second link (optional)' ),
				'summary'     => array( 'textarea', 'Summary' ),
			),
		);
	}

	/** Site-wide settings. */
	public static function settings_schema() {
		return array(
			'Store'           => array(
				'store_status'    => array( 'select', 'Online store', array( 'soon' => 'Launching soon: orders go to WhatsApp', 'live' => 'Live: buttons add to the WooCommerce cart' ) ),
				'store_notice'    => array( 'text', 'Store notice', 'Shown while the store is “launching soon”.' ),
				'commerce_origin' => array( 'url', 'WooCommerce address', 'Where cart, checkout and booking pages live. Usually this site.' ),
			),
			'Contact'         => array(
				'general_email'     => array( 'text', 'Email' ),
				'general_phones'    => array( 'textarea', 'Telephones', 'One per line.' ),
				'general_whatsapp'  => array( 'text', 'WhatsApp number', 'Digits only, with country code, e.g. 971586856755.' ),
				'catering_email'    => array( 'text', 'Catering email' ),
				'catering_phones'   => array( 'textarea', 'Catering telephones' ),
				'catering_whatsapp' => array( 'text', 'Catering WhatsApp' ),
				'press_email'       => array( 'text', 'Press email' ),
				'press_phones'      => array( 'textarea', 'Press telephones' ),
				'press_whatsapp'    => array( 'text', 'Press WhatsApp' ),
				'instagram'         => array( 'url', 'Instagram' ),
			),
			'Opening screen'  => array(
				'hero'            => array( 'hero', 'Hero photographs', 'Up to four slides. Each needs a wide photo; add a portrait photo for phones.' ),
			),
			'Page copy'       => array(
				'story_about'       => array( 'textarea', 'About (homepage)', 'Separate paragraphs with a blank line.' ),
				'story_long'        => array( 'textarea', 'Our story' ),
				'story_closing'     => array( 'text', 'Our story: closing line' ),
				'story_philosophy'  => array( 'textarea', 'Flour, water, salt' ),
				'story_setting'     => array( 'textarea', 'The setting (villa)' ),
				'menu_intro'        => array( 'textarea', 'Menu introduction' ),
				'catering'          => array( 'textarea', 'Catering' ),
				'time_out_market'   => array( 'textarea', 'Time Out Market' ),
				'masterclass_intro' => array( 'textarea', 'Masterclass introduction' ),
				'kids_intro'        => array( 'textarea', 'Kids classes introduction' ),
				'kids_booking_url'  => array( 'url', 'Kids classes booking link' ),
				'keanus_text'       => array( 'textarea', 'Keanu’s' ),
				'keanus_book'       => array( 'url', 'Keanu’s booking link' ),
			),
			'Analytics'       => array(
				'ga4'        => array( 'text', 'Google Analytics 4 ID', 'e.g. G-XXXXXXX. Leave empty to disable.' ),
				'meta_pixel' => array( 'text', 'Meta Pixel ID', 'Leave empty to disable.' ),
			),
			'Front end'       => array(
				'frontend_url'      => array( 'url', 'Front-end address', 'The public website, e.g. https://threebyeva.com. Allowed to read prices and stock from this site.' ),
				'rebuild_mode'      => array( 'select', 'Rebuild the front end', array( 'off' => 'Off', 'hook' => 'Call a build hook (Netlify, Cloudflare Pages, Vercel)', 'github' => 'Start a GitHub Actions build' ) ),
				'rebuild_hook_url'  => array( 'url', 'Build hook address', 'For “Call a build hook”.' ),
				'github_repo'       => array( 'text', 'GitHub repository', 'For GitHub builds, e.g. owner/name. Put the token in wp-config.php as THREE_HEADLESS_GITHUB_TOKEN.' ),
				'redirect_frontend' => array( 'checkbox', 'Send visitors to the front end', 'Redirects public WordPress pages to the front-end address. Cart, checkout, accounts and class booking pages stay here.' ),
			),
		);
	}

	public static function boot() {
		add_action( 'init', array( __CLASS__, 'register' ) );
		add_action( 'admin_menu', array( __CLASS__, 'admin_menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'register_setting' ) );
		add_action( 'add_meta_boxes', array( __CLASS__, 'meta_boxes' ) );
		add_action( 'save_post', array( __CLASS__, 'save_meta' ), 10, 2 );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'admin_assets' ) );
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
		add_action( 'tbe_menu_section_add_form_fields', array( __CLASS__, 'term_fields_add' ) );
		add_action( 'tbe_menu_section_edit_form_fields', array( __CLASS__, 'term_fields_edit' ) );
		add_action( 'created_tbe_menu_section', array( __CLASS__, 'save_term' ) );
		add_action( 'edited_tbe_menu_section', array( __CLASS__, 'save_term' ) );

		// Anything that changes what the front end shows schedules a rebuild.
		foreach ( array( 'save_post', 'deleted_post', 'trashed_post', 'edited_term', 'created_term', 'delete_term' ) as $hook ) {
			add_action( $hook, array( __CLASS__, 'content_changed' ), 20, 3 );
		}
		add_action( 'update_option_' . self::OPTION, array( __CLASS__, 'flush_and_schedule' ) );
		add_action( self::HOOK_EVT, array( __CLASS__, 'trigger_rebuild' ) );

		add_action( 'admin_post_three_headless_rebuild', array( __CLASS__, 'manual_rebuild' ) );
		add_filter( 'use_block_editor_for_post_type', array( __CLASS__, 'classic_editor' ), 10, 2 );
		add_filter( 'rest_pre_serve_request', array( __CLASS__, 'cors' ), 10, 4 );
		add_action( 'template_redirect', array( __CLASS__, 'maybe_redirect' ), 1 );

		foreach ( array_keys( self::types() ) as $type ) {
			add_filter( "manage_{$type}_posts_columns", array( __CLASS__, 'columns' ) );
			add_action( "manage_{$type}_posts_custom_column", array( __CLASS__, 'column_value' ), 10, 2 );
		}
	}

	/* ---------------------------------------------------------------- *
	 * Content model
	 * ---------------------------------------------------------------- */

	public static function register() {
		foreach ( self::types() as $type => list( $plural, $singular, $rest_base, $icon ) ) {
			register_post_type(
				$type,
				array(
					'labels'       => array(
						'name'          => $plural,
						'singular_name' => $singular,
						'add_new'       => "Add {$singular}",
						'add_new_item'  => "Add {$singular}",
						'edit_item'     => "Edit {$singular}",
						'all_items'     => $plural,
					),
					'public'       => false,
					'show_ui'      => true,
					'show_in_menu' => 'three-headless',
					'show_in_rest' => true,
					'rest_base'    => $rest_base,
					'menu_icon'    => $icon,
					// Only founders use the text editor (their biography).
					'supports'     => 'tbe_person' === $type ? array( 'title', 'editor', 'thumbnail', 'page-attributes', 'custom-fields' ) : array( 'title', 'thumbnail', 'page-attributes', 'custom-fields' ),
					'hierarchical' => false,
				)
			);
			foreach ( self::fields()[ $type ] as $key => $field ) {
				$is_number = 'number' === $field[0];
				$is_bool   = 'checkbox' === $field[0];
				register_post_meta(
					$type,
					$key,
					array(
						'type'              => $is_number ? 'number' : ( $is_bool ? 'boolean' : 'string' ),
						'single'            => true,
						'show_in_rest'      => true,
						'sanitize_callback' => function ( $value ) use ( $field ) {
							return Three_Headless::sanitize_value( $field[0], $value );
						},
						'auth_callback'     => function () {
							return current_user_can( 'edit_posts' );
						},
					)
				);
			}
		}

		register_taxonomy(
			'tbe_menu_section',
			'tbe_dish',
			array(
				'labels'            => array(
					'name'          => 'Menu sections',
					'singular_name' => 'Menu section',
					'add_new_item'  => 'Add menu section',
				),
				'public'            => false,
				'show_ui'           => true,
				'show_in_rest'      => true,
				'rest_base'         => 'menu-sections',
				'hierarchical'      => true,
				'show_admin_column' => true,
			)
		);
		foreach ( array( 'lede' => 'string', 'order' => 'integer', 'image' => 'integer' ) as $key => $type ) {
			register_term_meta(
				'tbe_menu_section',
				$key,
				array(
					'type'         => $type,
					'single'       => true,
					'show_in_rest' => true,
				)
			);
		}
	}

	/** The structured fields read best in the classic editor, under the title. */
	public static function classic_editor( $use, $post_type ) {
		return isset( self::types()[ $post_type ] ) ? false : $use;
	}

	public static function sanitize_value( $type, $value ) {
		switch ( $type ) {
			case 'number':
				return ( '' === $value || null === $value ) ? '' : (float) $value;
			case 'url':
				return esc_url_raw( (string) $value );
			case 'textarea':
				return sanitize_textarea_field( (string) $value );
			case 'checkbox':
				return (bool) $value;
			case 'image':
				return (string) absint( $value );
			case 'images':
				return implode( ',', array_filter( array_map( 'absint', explode( ',', (string) $value ) ) ) );
			default:
				return sanitize_text_field( (string) $value );
		}
	}

	/* ---------------------------------------------------------------- *
	 * Admin: menu, meta boxes, settings
	 * ---------------------------------------------------------------- */

	public static function admin_menu() {
		add_menu_page( 'Three by Eva', 'Three by Eva', 'edit_posts', 'three-headless', array( __CLASS__, 'dashboard_page' ), 'dashicons-store', 3 );
		add_submenu_page( 'three-headless', 'Overview', 'Overview', 'edit_posts', 'three-headless', array( __CLASS__, 'dashboard_page' ) );
		add_submenu_page( 'three-headless', 'Menu sections', 'Menu sections', 'manage_categories', 'edit-tags.php?taxonomy=tbe_menu_section&post_type=tbe_dish' );
		add_submenu_page( 'three-headless', 'Site settings', 'Site settings', 'manage_options', 'three-headless-settings', array( __CLASS__, 'settings_page' ) );
	}

	public static function admin_assets( $hook ) {
		$screen = get_current_screen();
		$ours   = $screen && ( isset( self::types()[ $screen->post_type ] ) || false !== strpos( (string) $hook, 'three-headless' ) || 'tbe_menu_section' === $screen->taxonomy );
		if ( ! $ours ) {
			return;
		}
		wp_enqueue_media();
		wp_register_script( 'three-headless-admin', false, array( 'jquery' ), self::VERSION, true );
		wp_enqueue_script( 'three-headless-admin' );
		wp_add_inline_script( 'three-headless-admin', self::admin_js() );
		wp_register_style( 'three-headless-admin', false, array(), self::VERSION );
		wp_enqueue_style( 'three-headless-admin' );
		wp_add_inline_style( 'three-headless-admin', self::admin_css() );
	}

	public static function meta_boxes() {
		foreach ( self::types() as $type => $labels ) {
			// The raw “Custom Fields” box would duplicate the fields below; editors use the Details box.
			remove_meta_box( 'postcustom', $type, 'normal' );
			add_meta_box( 'three-headless-fields', 'Details', array( __CLASS__, 'render_meta_box' ), $type, 'normal', 'high' );
		}
	}

	public static function render_meta_box( $post ) {
		wp_nonce_field( 'three_headless_meta', 'three_headless_nonce' );
		echo '<div class="th-fields">';
		foreach ( self::fields()[ $post->post_type ] as $key => $field ) {
			self::render_field( "th_meta[{$key}]", $field, get_post_meta( $post->ID, $key, true ) );
		}
		echo '</div>';
		$notes = array(
			'tbe_dish'   => 'The title is the dish name. Set the featured image for signature dishes. Use “Order” (Page attributes) to sort.',
			'tbe_person' => 'The text editor holds the biography. The featured image is the main portrait.',
			'tbe_class'  => 'The featured image leads the class. Use “Order” to sort.',
		);
		if ( isset( $notes[ $post->post_type ] ) ) {
			echo '<p class="description">' . esc_html( $notes[ $post->post_type ] ) . '</p>';
		}
	}

	public static function render_field( $name, $field, $value, $id = null ) {
		$type  = $field[0];
		$label = $field[1];
		$help  = ( 'select' === $type ) ? ( $field[3] ?? '' ) : ( $field[2] ?? '' );
		$id    = $id ?: 'th-' . sanitize_html_class( str_replace( array( '[', ']' ), '-', $name ) );
		echo '<div class="th-field th-field--' . esc_attr( $type ) . '">';
		if ( 'checkbox' !== $type ) {
			echo '<label for="' . esc_attr( $id ) . '">' . esc_html( $label ) . '</label>';
		}
		switch ( $type ) {
			case 'textarea':
				echo '<textarea id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" rows="5">' . esc_textarea( (string) $value ) . '</textarea>';
				break;
			case 'select':
				echo '<select id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '">';
				foreach ( $field[2] as $opt => $text ) {
					echo '<option value="' . esc_attr( $opt ) . '"' . selected( $value, $opt, false ) . '>' . esc_html( $text ) . '</option>';
				}
				echo '</select>';
				break;
			case 'checkbox':
				echo '<label><input type="checkbox" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="1"' . checked( (bool) $value, true, false ) . '> ' . esc_html( $label ) . '</label>';
				break;
			case 'image':
			case 'images':
				$multiple = 'images' === $type ? '1' : '0';
				echo '<div class="th-media" data-multiple="' . esc_attr( $multiple ) . '">';
				echo '<input type="hidden" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $value ) . '">';
				echo '<div class="th-media__preview">';
				foreach ( array_filter( array_map( 'absint', explode( ',', (string) $value ) ) ) as $att ) {
					echo wp_get_attachment_image( $att, 'thumbnail' );
				}
				echo '</div><button type="button" class="button th-media__pick">' . ( '1' === $multiple ? 'Choose photos' : 'Choose photo' ) . '</button> <button type="button" class="button-link th-media__clear">Remove</button></div>';
				break;
			case 'number':
				echo '<input type="number" step="0.01" min="0" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $value ) . '">';
				break;
			case 'url':
				echo '<input type="url" class="regular-text" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $value ) . '">';
				break;
			default:
				echo '<input type="text" class="regular-text" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $value ) . '">';
		}
		if ( $help ) {
			echo '<p class="description">' . esc_html( $help ) . '</p>';
		}
		echo '</div>';
	}

	public static function save_meta( $post_id, $post ) {
		if ( ! isset( self::types()[ $post->post_type ] ) || ! isset( $_POST['three_headless_nonce'] ) ) {
			return;
		}
		if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['three_headless_nonce'] ) ), 'three_headless_meta' ) ) {
			return;
		}
		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$input = isset( $_POST['th_meta'] ) && is_array( $_POST['th_meta'] ) ? wp_unslash( $_POST['th_meta'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- sanitized per field below.
		foreach ( self::fields()[ $post->post_type ] as $key => $field ) {
			$raw = $input[ $key ] ?? ( 'checkbox' === $field[0] ? '' : null );
			if ( null === $raw ) {
				continue;
			}
			update_post_meta( $post_id, $key, self::sanitize_value( $field[0], $raw ) );
		}
	}

	/* Menu section term meta */

	public static function term_fields_add() {
		echo '<div class="form-field">';
		self::render_field( 'th_term[lede]', array( 'text', 'Introduction line' ), '' );
		self::render_field( 'th_term[order]', array( 'number', 'Order' ), '' );
		self::render_field( 'th_term[image]', array( 'image', 'Photograph' ), '' );
		echo '</div>';
	}

	public static function term_fields_edit( $term ) {
		echo '<tr class="form-field"><th>Section details</th><td>';
		self::render_field( 'th_term[lede]', array( 'text', 'Introduction line' ), get_term_meta( $term->term_id, 'lede', true ) );
		self::render_field( 'th_term[order]', array( 'number', 'Order' ), get_term_meta( $term->term_id, 'order', true ) );
		self::render_field( 'th_term[image]', array( 'image', 'Photograph' ), get_term_meta( $term->term_id, 'image', true ) );
		echo '</td></tr>';
	}

	public static function save_term( $term_id ) {
		if ( ! current_user_can( 'manage_categories' ) || empty( $_POST['th_term'] ) || ! is_array( $_POST['th_term'] ) ) {
			return;
		}
		check_admin_referer( isset( $_POST['action'] ) && 'add-tag' === $_POST['action'] ? 'add-tag' : 'update-tag_' . $term_id, isset( $_POST['action'] ) && 'add-tag' === $_POST['action'] ? '_wpnonce_add-tag' : '_wpnonce' );
		$in = wp_unslash( $_POST['th_term'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- sanitized below.
		update_term_meta( $term_id, 'lede', sanitize_text_field( $in['lede'] ?? '' ) );
		update_term_meta( $term_id, 'order', (int) ( $in['order'] ?? 0 ) );
		update_term_meta( $term_id, 'image', absint( $in['image'] ?? 0 ) );
	}

	/* Settings */

	public static function register_setting() {
		register_setting(
			'three_headless',
			self::OPTION,
			array(
				'type'              => 'object',
				'sanitize_callback' => array( __CLASS__, 'sanitize_settings' ),
				'default'           => array(),
			)
		);
	}

	public static function sanitize_settings( $input ) {
		$out = array();
		$input = is_array( $input ) ? $input : array();
		foreach ( self::settings_schema() as $group ) {
			foreach ( $group as $key => $field ) {
				if ( 'hero' === $field[0] ) {
					$slides = array();
					foreach ( (array) ( $input['hero'] ?? array() ) as $slide ) {
						if ( empty( $slide['image'] ) ) {
							continue;
						}
						$slides[] = array(
							'image'        => absint( $slide['image'] ),
							'mobile_image' => absint( $slide['mobile_image'] ?? 0 ),
							'focus'        => sanitize_text_field( $slide['focus'] ?? '50% 50%' ),
							'mobile_focus' => sanitize_text_field( $slide['mobile_focus'] ?? '50% 50%' ),
							'caption'      => sanitize_text_field( $slide['caption'] ?? '' ),
							'detail'       => sanitize_text_field( $slide['detail'] ?? '' ),
							'alt'          => sanitize_text_field( $slide['alt'] ?? '' ),
						);
					}
					$out['hero'] = array_slice( $slides, 0, 4 );
					continue;
				}
				$out[ $key ] = self::sanitize_value( $field[0], $input[ $key ] ?? '' );
			}
		}
		return $out;
	}

	public static function settings() {
		$s = get_option( self::OPTION, array() );
		return is_array( $s ) ? $s : array();
	}

	public static function settings_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$s = self::settings();
		echo '<div class="wrap th-wrap"><h1>Site settings</h1>';
		echo '<p class="th-lede">Everything here feeds the public website. Saving starts a rebuild of the front end when rebuilds are switched on.</p>';
		echo '<form method="post" action="options.php">';
		settings_fields( 'three_headless' );
		foreach ( self::settings_schema() as $group => $fields ) {
			echo '<section class="th-card"><h2>' . esc_html( $group ) . '</h2>';
			foreach ( $fields as $key => $field ) {
				if ( 'hero' === $field[0] ) {
					self::render_hero( $s['hero'] ?? array(), $field );
					continue;
				}
				self::render_field( self::OPTION . "[{$key}]", $field, $s[ $key ] ?? '' );
			}
			echo '</section>';
		}
		submit_button( 'Save settings' );
		echo '</form></div>';
	}

	private static function render_hero( $slides, $field ) {
		echo '<p class="description">' . esc_html( $field[2] ) . '</p><div class="th-hero">';
		for ( $i = 0; $i < 4; $i++ ) {
			$sl = $slides[ $i ] ?? array();
			$n  = self::OPTION . "[hero][{$i}]";
			echo '<fieldset class="th-hero__slide"><legend>Slide ' . ( $i + 1 ) . '</legend>';
			self::render_field( "{$n}[image]", array( 'image', 'Wide photo' ), $sl['image'] ?? '' );
			self::render_field( "{$n}[mobile_image]", array( 'image', 'Phone photo (portrait)' ), $sl['mobile_image'] ?? '' );
			self::render_field( "{$n}[focus]", array( 'text', 'Focal point', 'Horizontal and vertical %, e.g. 50% 40%.' ), $sl['focus'] ?? '50% 50%' );
			self::render_field( "{$n}[mobile_focus]", array( 'text', 'Phone focal point' ), $sl['mobile_focus'] ?? '50% 50%' );
			self::render_field( "{$n}[caption]", array( 'text', 'Caption (handwritten part)', 'e.g. The villa' ), $sl['caption'] ?? '' );
			self::render_field( "{$n}[detail]", array( 'text', 'Caption detail', 'e.g. Jumeirah, Dubai' ), $sl['detail'] ?? '' );
			self::render_field( "{$n}[alt]", array( 'text', 'Description for screen readers' ), $sl['alt'] ?? '' );
			echo '</fieldset>';
		}
		echo '</div>';
	}

	public static function dashboard_page() {
		$s      = self::settings();
		$counts = array();
		foreach ( self::types() as $type => $labels ) {
			$c               = wp_count_posts( $type );
			$counts[ $type ] = array( $labels[0], (int) ( $c->publish ?? 0 ), (int) ( $c->draft ?? 0 ) );
		}
		$last = get_option( 'three_headless_last_rebuild', array() );

		if ( isset( $_GET['th_rebuilt'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification -- display only.
			echo '<div class="notice notice-success is-dismissible"><p>Rebuild requested.</p></div>';
		}
		echo '<div class="wrap th-wrap"><h1>Three by Eva</h1><p class="th-lede">The dashboard for the website. Edit content here; the front end rebuilds from it.</p>';
		echo '<div class="th-grid">';
		foreach ( $counts as $type => list( $label, $pub, $draft ) ) {
			echo '<a class="th-stat" href="' . esc_url( admin_url( 'edit.php?post_type=' . $type ) ) . '"><span>' . esc_html( $label ) . '</span><b>' . esc_html( (string) $pub ) . '</b><small>' . esc_html( $draft ? "{$draft} draft" . ( 1 === $draft ? '' : 's' ) : 'published' ) . '</small></a>';
		}
		echo '</div>';

		echo '<section class="th-card"><h2>Front end</h2><dl class="th-dl">';
		echo '<dt>Website</dt><dd>' . ( ! empty( $s['frontend_url'] ) ? '<a href="' . esc_url( $s['frontend_url'] ) . '" target="_blank" rel="noopener">' . esc_html( $s['frontend_url'] ) . '</a>' : 'Not set' ) . '</dd>';
		echo '<dt>Online store</dt><dd>' . esc_html( 'live' === ( $s['store_status'] ?? 'soon' ) ? 'Live' : 'Launching soon (WhatsApp orders)' ) . '</dd>';
		echo '<dt>Content feed</dt><dd><a href="' . esc_url( rest_url( self::NS . '/site' ) ) . '" target="_blank" rel="noopener"><code>' . esc_html( rest_url( self::NS . '/site' ) ) . '</code></a></dd>';
		echo '<dt>Rebuilds</dt><dd>' . esc_html( self::rebuild_label( $s ) ) . '</dd>';
		if ( $last ) {
			echo '<dt>Last rebuild</dt><dd>' . esc_html( sprintf( '%s · %s', wp_date( 'j M Y, H:i', (int) $last['time'] ), $last['result'] ) ) . '</dd>';
		}
		echo '</dl>';
		if ( 'off' !== ( $s['rebuild_mode'] ?? 'off' ) && current_user_can( 'manage_options' ) ) {
			echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
			wp_nonce_field( 'three_headless_rebuild' );
			echo '<input type="hidden" name="action" value="three_headless_rebuild">';
			submit_button( 'Rebuild the website now', 'secondary', 'submit', false );
			echo '</form>';
		}
		echo '</section></div>';
	}

	private static function rebuild_label( $s ) {
		switch ( $s['rebuild_mode'] ?? 'off' ) {
			case 'hook':
				return 'Build hook, about a minute after each change';
			case 'github':
				return 'GitHub Actions (' . ( $s['github_repo'] ?? '?' ) . '), about a minute after each change' . ( self::github_token() ? '' : ' · token missing from wp-config.php' );
			default:
				return 'Off';
		}
	}

	public static function columns( $cols ) {
		$type = get_current_screen()->post_type ?? '';
		$add  = array(
			'tbe_dish'     => array( 'th_price' => 'Price', 'th_venue' => 'Menu' ),
			'tbe_class'    => array( 'th_kind' => 'Type', 'th_host' => 'Led by' ),
			'tbe_location' => array( 'th_address' => 'Address' ),
			'tbe_person'   => array( 'th_role' => 'Role' ),
			'tbe_story'    => array( 'th_outlet' => 'Publication' ),
		);
		$date = $cols['date'] ?? null;
		unset( $cols['date'] );
		$cols = array_merge( $cols, $add[ $type ] ?? array() );
		if ( $date ) {
			$cols['date'] = $date;
		}
		return $cols;
	}

	public static function column_value( $col, $post_id ) {
		$map = array( 'th_price' => 'price', 'th_venue' => 'venue', 'th_kind' => 'kind', 'th_host' => 'host', 'th_address' => 'address', 'th_role' => 'role', 'th_outlet' => 'outlet' );
		if ( ! isset( $map[ $col ] ) ) {
			return;
		}
		$v      = get_post_meta( $post_id, $map[ $col ], true );
		$labels = array(
			'th_venue' => array( 'villa' => 'Villa signature', 'market' => 'Time Out Market' ),
			'th_kind'  => array( 'masterclass' => 'Masterclass', 'kids' => 'Kids class', 'past' => 'Past edition' ),
		);
		if ( isset( $labels[ $col ][ $v ] ) ) {
			$v = $labels[ $col ][ $v ];
		}
		if ( 'th_price' === $col && '' !== $v ) {
			$v = number_format_i18n( (float) $v ) . ' AED';
		}
		echo esc_html( '' === $v ? '—' : (string) $v );
	}

	/* ---------------------------------------------------------------- *
	 * REST: one feed for the front-end build
	 * ---------------------------------------------------------------- */

	public static function routes() {
		register_rest_route(
			self::NS,
			'/site',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => function () {
					$feed = get_transient( self::CACHE );
					if ( false === $feed ) {
						$feed = self::feed();
						set_transient( self::CACHE, $feed, HOUR_IN_SECONDS );
					}
					return rest_ensure_response( $feed );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/settings',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => function () {
						return current_user_can( 'manage_options' );
					},
					'callback'            => function () {
						return self::settings();
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => function () {
						return current_user_can( 'manage_options' );
					},
					'callback'            => function ( WP_REST_Request $req ) {
						$merged = array_merge( self::settings(), (array) $req->get_json_params() );
						update_option( self::OPTION, self::sanitize_settings( $merged ) );
						return self::settings();
					},
				),
			)
		);
	}

	public static function image( $id ) {
		$id = absint( $id );
		if ( ! $id || ! wp_attachment_is_image( $id ) ) {
			return null;
		}
		$full = wp_get_attachment_image_src( $id, 'full' );
		if ( ! $full ) {
			return null;
		}
		$meta   = wp_get_attachment_metadata( $id );
		$sizes  = array();
		$base   = trailingslashit( dirname( $full[0] ) );
		foreach ( (array) ( $meta['sizes'] ?? array() ) as $size ) {
			if ( ! empty( $size['file'] ) && ! empty( $size['width'] ) ) {
				$sizes[ (int) $size['width'] ] = $base . $size['file'];
			}
		}
		$sizes[ (int) $full[1] ] = $full[0];
		ksort( $sizes );
		$srcset = array();
		foreach ( $sizes as $w => $url ) {
			$srcset[] = $url . ' ' . $w . 'w';
		}
		return array(
			'id'     => $id,
			'src'    => $full[0],
			'width'  => (int) $full[1],
			'height' => (int) $full[2],
			'srcset' => implode( ', ', $srcset ),
			'alt'    => (string) get_post_meta( $id, '_wp_attachment_image_alt', true ),
		);
	}

	private static function lines( $text, $split = false ) {
		$out = array();
		foreach ( preg_split( '/\r?\n/', (string) $text ) as $line ) {
			$line = trim( $line );
			if ( '' === $line ) {
				continue;
			}
			$out[] = $split ? array_map( 'trim', array_pad( explode( '|', $line, 2 ), 2, '' ) ) : $line;
		}
		return $out;
	}

	private static function paras( $text ) {
		return array_values( array_filter( array_map( 'trim', preg_split( '/\r?\n\s*\r?\n/', (string) $text ) ) ) );
	}

	private static function posts( $type ) {
		return get_posts(
			array(
				'post_type'      => $type,
				'post_status'    => 'publish',
				'posts_per_page' => 200,
				'orderby'        => array( 'menu_order' => 'ASC', 'date' => 'ASC' ),
				'no_found_rows'  => true,
			)
		);
	}

	private static function meta( $post, $key ) {
		return get_post_meta( $post->ID, $key, true );
	}

	public static function feed() {
		$s = self::settings();

		$contact = array();
		foreach ( array( 'general', 'catering', 'press' ) as $team ) {
			$contact[ $team ] = array(
				'email'    => $s[ "{$team}_email" ] ?? '',
				'phones'   => self::lines( $s[ "{$team}_phones" ] ?? '' ),
				'whatsapp' => preg_replace( '/\D+/', '', (string) ( $s[ "{$team}_whatsapp" ] ?? '' ) ),
			);
		}

		$hero = array();
		foreach ( (array) ( $s['hero'] ?? array() ) as $slide ) {
			$img = self::image( $slide['image'] );
			if ( ! $img ) {
				continue;
			}
			$hero[] = array(
				'image'        => $img,
				'mobile_image' => self::image( $slide['mobile_image'] ) ?: $img,
				'focus'        => $slide['focus'],
				'mobile_focus' => $slide['mobile_focus'],
				'caption'      => $slide['caption'],
				'detail'       => $slide['detail'],
				'alt'          => $slide['alt'] ?: $img['alt'],
			);
		}

		$dishes = array( 'villa' => array(), 'market' => array() );
		foreach ( self::posts( 'tbe_dish' ) as $p ) {
			$terms = wp_get_post_terms( $p->ID, 'tbe_menu_section' );
			$price = self::meta( $p, 'price' );
			$dishes[ self::meta( $p, 'venue' ) === 'villa' ? 'villa' : 'market' ][] = array(
				'id'          => $p->post_name,
				'name'        => get_the_title( $p ),
				'price'       => '' === $price ? null : (float) $price,
				'subtitle'    => self::meta( $p, 'subtitle' ),
				'description' => self::meta( $p, 'description' ),
				'image'       => self::image( get_post_thumbnail_id( $p ) ),
				'section'     => $terms && ! is_wp_error( $terms ) ? $terms[0]->slug : '',
			);
		}
		$sections = array();
		$terms    = get_terms( array( 'taxonomy' => 'tbe_menu_section', 'hide_empty' => false ) );
		if ( ! is_wp_error( $terms ) ) {
			foreach ( $terms as $t ) {
				$sections[] = array(
					'id'    => $t->slug,
					'title' => $t->name,
					'lede'  => (string) get_term_meta( $t->term_id, 'lede', true ),
					'order' => (int) get_term_meta( $t->term_id, 'order', true ),
					'image' => self::image( get_term_meta( $t->term_id, 'image', true ) ),
					'items' => array_values(
						array_map(
							function ( $d ) {
								return array( $d['name'], $d['price'], $d['description'] );
							},
							array_filter(
								$dishes['market'],
								function ( $d ) use ( $t ) {
									return $d['section'] === $t->slug;
								}
							)
						)
					),
				);
			}
			usort(
				$sections,
				function ( $a, $b ) {
					return $a['order'] <=> $b['order'];
				}
			);
			$sections = array_values(
				array_filter(
					$sections,
					function ( $sec ) {
						return ! empty( $sec['items'] );
					}
				)
			);
		}

		$classes = array( 'masterclass' => array(), 'kids' => array(), 'past' => array() );
		foreach ( self::posts( 'tbe_class' ) as $p ) {
			$kind = self::meta( $p, 'kind' ) ?: 'masterclass';
			$classes[ isset( $classes[ $kind ] ) ? $kind : 'masterclass' ][] = array(
				'id'       => $p->post_name,
				'title'    => get_the_title( $p ),
				'subtitle' => self::meta( $p, 'subtitle' ),
				'host'     => self::meta( $p, 'host' ),
				'ages'     => self::meta( $p, 'ages' ),
				'book'     => self::meta( $p, 'booking_url' ),
				'lede'     => self::meta( $p, 'lede' ),
				'text'     => self::meta( $p, 'lede' ),
				'learn'    => self::lines( self::meta( $p, 'learn' ), true ),
				'expect'   => self::lines( self::meta( $p, 'expect' ) ),
				'image'    => self::image( get_post_thumbnail_id( $p ) ),
				'gallery'  => array_values( array_filter( array_map( array( __CLASS__, 'image' ), explode( ',', (string) self::meta( $p, 'gallery' ) ) ) ) ),
			);
		}

		$locations = array();
		foreach ( self::posts( 'tbe_location' ) as $p ) {
			$locations[] = array(
				'id'        => $p->post_name,
				'name'      => get_the_title( $p ),
				'kind'      => self::meta( $p, 'kind_label' ),
				'address'   => self::meta( $p, 'address' ),
				'street'    => self::meta( $p, 'street' ),
				'locality'  => self::meta( $p, 'locality' ),
				'map'       => self::meta( $p, 'map_url' ),
				'phone'     => self::meta( $p, 'phone' ) ?: null,
				'hours'     => self::lines( self::meta( $p, 'hours' ), true ),
				'hoursNote' => self::meta( $p, 'hours_note' ),
				'reserve'   => self::meta( $p, 'reserve_url' ) ?: null,
				'menuLink'  => self::meta( $p, 'menu_link' ),
				'image'     => self::image( get_post_thumbnail_id( $p ) ),
			);
		}

		$founders = array();
		foreach ( self::posts( 'tbe_person' ) as $p ) {
			$founders[] = array(
				'id'         => $p->post_name,
				'name'       => get_the_title( $p ),
				'role'       => self::meta( $p, 'role' ),
				'paragraphs' => self::paras( wp_strip_all_tags( $p->post_content ) ),
				'image'      => self::image( get_post_thumbnail_id( $p ) ),
				'candid'     => self::image( self::meta( $p, 'candid' ) ),
			);
		}

		$journal = array();
		foreach ( self::posts( 'tbe_story' ) as $p ) {
			$journal[] = array(
				'kind'   => self::meta( $p, 'kind' ),
				'title'  => get_the_title( $p ),
				'outlet' => self::meta( $p, 'outlet' ),
				'url'    => self::meta( $p, 'url' ),
				'alt'    => self::meta( $p, 'alt_url' ),
				'text'   => self::meta( $p, 'summary' ),
				'image'  => self::image( get_post_thumbnail_id( $p ) ),
			);
		}

		return array(
			'generated' => gmdate( 'c' ),
			'version'   => self::VERSION,
			'site'      => array(
				'storeStatus'    => $s['store_status'] ?? 'soon',
				'storeNotice'    => $s['store_notice'] ?? '',
				'commerceOrigin' => untrailingslashit( $s['commerce_origin'] ?? home_url() ),
				'instagram'      => $s['instagram'] ?? '',
				'ga4'            => $s['ga4'] ?? '',
				'metaPixel'      => $s['meta_pixel'] ?? '',
				'frontendUrl'    => untrailingslashit( $s['frontend_url'] ?? '' ),
			),
			'contact'   => $contact,
			'hero'      => $hero,
			'story'     => array(
				'about'         => self::paras( $s['story_about'] ?? '' ),
				'long'          => self::paras( $s['story_long'] ?? '' ),
				'closing'       => $s['story_closing'] ?? '',
				'philosophy'    => implode( ' ', self::paras( $s['story_philosophy'] ?? '' ) ),
				'setting'       => self::paras( $s['story_setting'] ?? '' ),
				'menuIntro'     => self::paras( $s['menu_intro'] ?? '' ),
				'catering'      => self::paras( $s['catering'] ?? '' ),
				'timeOutMarket' => self::paras( $s['time_out_market'] ?? '' ),
			),
			'signatures' => $dishes['villa'],
			'marketMenu' => $sections,
			'masterclass' => array(
				'intro'   => self::paras( $s['masterclass_intro'] ?? '' ),
				'classes' => $classes['masterclass'],
				'past'    => $classes['past'],
				'kids'    => array(
					'intro'   => implode( ' ', self::paras( $s['kids_intro'] ?? '' ) ),
					'book'    => $s['kids_booking_url'] ?? '',
					'classes' => $classes['kids'],
				),
			),
			'locations' => $locations,
			'founders'  => $founders,
			'journal'   => $journal,
			'keanus'    => array(
				'text' => self::paras( $s['keanus_text'] ?? '' ),
				'book' => $s['keanus_book'] ?? '',
			),
		);
	}

	/* ---------------------------------------------------------------- *
	 * Rebuilds
	 * ---------------------------------------------------------------- */

	public static function content_changed( $id = 0, $arg2 = null, $arg3 = null ) {
		// save_post passes (post_id, post); term hooks pass (term_id, tt_id, taxonomy).
		$relevant = false;
		if ( current_filter() === 'save_post' || current_filter() === 'deleted_post' || current_filter() === 'trashed_post' ) {
			$type     = get_post_type( $id );
			$relevant = isset( self::types()[ $type ] ) || in_array( $type, array( 'product', 'product_variation', 'attachment' ), true );
			if ( wp_is_post_revision( $id ) || wp_is_post_autosave( $id ) ) {
				$relevant = false;
			}
		} else {
			$relevant = in_array( $arg3, array( 'tbe_menu_section', 'product_cat' ), true );
		}
		if ( $relevant ) {
			self::flush_and_schedule();
		}
	}

	public static function flush_and_schedule() {
		delete_transient( self::CACHE );
		$s = self::settings();
		if ( 'off' === ( $s['rebuild_mode'] ?? 'off' ) ) {
			return;
		}
		// Debounce: many saves within a minute produce one rebuild.
		if ( ! wp_next_scheduled( self::HOOK_EVT ) ) {
			wp_schedule_single_event( time() + 60, self::HOOK_EVT );
		}
	}

	private static function github_token() {
		return defined( 'THREE_HEADLESS_GITHUB_TOKEN' ) ? (string) THREE_HEADLESS_GITHUB_TOKEN : '';
	}

	public static function trigger_rebuild() {
		$s      = self::settings();
		$mode   = $s['rebuild_mode'] ?? 'off';
		$result = 'not sent';
		if ( 'hook' === $mode && ! empty( $s['rebuild_hook_url'] ) ) {
			$res    = wp_remote_post( $s['rebuild_hook_url'], array( 'timeout' => 15, 'body' => '{}' ) );
			$result = is_wp_error( $res ) ? 'failed: ' . $res->get_error_message() : 'HTTP ' . wp_remote_retrieve_response_code( $res );
		} elseif ( 'github' === $mode && ! empty( $s['github_repo'] ) && self::github_token() ) {
			$res    = wp_remote_post(
				'https://api.github.com/repos/' . rawurlencode( strtok( $s['github_repo'], '/' ) ) . '/' . rawurlencode( (string) substr( strstr( $s['github_repo'], '/' ), 1 ) ) . '/dispatches',
				array(
					'timeout' => 15,
					'headers' => array(
						'Authorization' => 'Bearer ' . self::github_token(),
						'Accept'        => 'application/vnd.github+json',
						'User-Agent'    => 'three-headless',
					),
					'body'    => wp_json_encode( array( 'event_type' => 'wp-content-updated' ) ),
				)
			);
			$result = is_wp_error( $res ) ? 'failed: ' . $res->get_error_message() : 'HTTP ' . wp_remote_retrieve_response_code( $res );
		}
		update_option( 'three_headless_last_rebuild', array( 'time' => time(), 'result' => $result ), false );
	}

	public static function manual_rebuild() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Not allowed.' );
		}
		check_admin_referer( 'three_headless_rebuild' );
		delete_transient( self::CACHE );
		self::trigger_rebuild();
		wp_safe_redirect( admin_url( 'admin.php?page=three-headless&th_rebuilt=1' ) );
		exit;
	}

	/* ---------------------------------------------------------------- *
	 * Front-end integration
	 * ---------------------------------------------------------------- */

	/** Let the front-end domain read the feed and the WooCommerce Store API (GET only). */
	public static function cors( $served, $result, $request, $server ) {
		$front  = untrailingslashit( self::settings()['frontend_url'] ?? '' );
		$origin = get_http_origin();
		$route  = $request->get_route();
		$public = 0 === strpos( $route, '/' . self::NS . '/site' ) || 0 === strpos( $route, '/wc/store/v1/products' );
		if ( $front && $origin && $public && strtolower( $origin ) === strtolower( $front ) && 'GET' === $request->get_method() ) {
			header( 'Access-Control-Allow-Origin: ' . esc_url_raw( $front ) );
			header( 'Vary: Origin', false );
		}
		return $served;
	}

	/** Optionally send visitors of public WordPress pages to the front end. */
	public static function maybe_redirect() {
		$s = self::settings();
		if ( empty( $s['redirect_frontend'] ) || empty( $s['frontend_url'] ) || is_admin() || wp_doing_ajax() || wp_doing_cron() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || is_user_logged_in() ) {
			return;
		}
		$path = (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '/', PHP_URL_PATH );
		// Paths that must stay on WordPress. Filter 'three_headless_keep_paths' to add more.
		$keep = apply_filters( 'three_headless_keep_paths', array( '/cart', '/checkout', '/my-account', '/customer-dashboard', '/wc-api', '/the-masterclass-edition/', '/wp-', '/cookie-policy', '/legal-notices', '/shop/gift-hamper/gift-hamper' ) );
		foreach ( $keep as $prefix ) {
			if ( 0 === strpos( $path, $prefix ) ) {
				return;
			}
		}
		if ( function_exists( 'is_cart' ) && ( is_cart() || is_checkout() || is_account_page() ) ) {
			return;
		}
		$front = untrailingslashit( $s['frontend_url'] );
		if ( 0 === strpos( home_url(), $front ) ) {
			return; // Same address: nothing to redirect to.
		}
		wp_redirect( $front . $path, 301, 'Three Headless' ); // phpcs:ignore WordPress.Security.SafeRedirect -- destination is an admin-set setting.
		exit;
	}

	/* ---------------------------------------------------------------- *
	 * Admin assets (inline, no build step)
	 * ---------------------------------------------------------------- */

	private static function admin_js() {
		return <<<'JS'
jQuery(function ($) {
  $(document).on('click', '.th-media__pick', function (e) {
    e.preventDefault();
    var box = $(this).closest('.th-media'), multiple = box.data('multiple') === 1 || box.data('multiple') === '1';
    var frame = wp.media({ title: multiple ? 'Choose photos' : 'Choose a photo', multiple: multiple, library: { type: 'image' } });
    frame.on('select', function () {
      var items = frame.state().get('selection').toJSON();
      box.find('input[type=hidden]').val(items.map(function (i) { return i.id; }).join(','));
      box.find('.th-media__preview').html(items.map(function (i) {
        var t = (i.sizes && (i.sizes.thumbnail || i.sizes.medium)) || i; return '<img src="' + t.url + '" alt="">';
      }).join(''));
    });
    frame.open();
  });
  $(document).on('click', '.th-media__clear', function (e) {
    e.preventDefault();
    var box = $(this).closest('.th-media'); box.find('input[type=hidden]').val(''); box.find('.th-media__preview').empty();
  });
});
JS;
	}

	private static function admin_css() {
		return <<<'CSS'
.th-wrap { max-width: 1100px; }
.th-lede { font-size: 15px; color: #50575e; max-width: 60ch; }
.th-fields { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 18px 28px; }
.th-field label { display: block; font-weight: 600; margin-bottom: 6px; }
.th-field textarea, .th-field input[type=text], .th-field input[type=url] { width: 100%; }
.th-field--textarea { grid-column: 1 / -1; }
.th-field--images { grid-column: 1 / -1; }
.th-card .th-field { margin-bottom: 18px; max-width: 720px; }
.th-media__preview { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.th-media__preview img { width: 72px; height: 72px; object-fit: cover; border-radius: 3px; box-shadow: 0 0 0 1px #dcdcde; }
.th-card { background: #fff; border: 1px solid #dcdcde; border-radius: 4px; padding: 8px 24px 16px; margin: 20px 0; }
.th-card h2 { font-size: 16px; }
.th-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; margin: 20px 0; }
.th-stat { display: grid; gap: 4px; padding: 18px; background: #343C2B; color: #F5F0E7; border-radius: 4px; text-decoration: none; }
.th-stat:hover, .th-stat:focus { background: #68704D; color: #fff; }
.th-stat span { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; opacity: .8; }
.th-stat b { font-size: 34px; line-height: 1.1; font-weight: 400; }
.th-stat small { opacity: .7; }
.th-dl { display: grid; grid-template-columns: 160px 1fr; gap: 8px 16px; }
.th-dl dt { font-weight: 600; }
.th-dl dd { margin: 0; }
.th-hero { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.th-hero__slide { border: 1px solid #dcdcde; border-radius: 4px; padding: 12px; }
.th-hero__slide legend { font-weight: 600; padding: 0 6px; }
CSS;
	}
}

Three_Headless::boot();
