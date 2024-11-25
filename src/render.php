<?php
// if (!function_exists('str_get_html'))   {
// 	include('simplehtmldom_1_9_1/simple_html_dom.php');
// }
/**
 * PHP file to use when rendering the block type on the server to show on the front end.
 *
 * The following variables are exposed to the file:
 *     $attributes (array): The block attributes.
 *     $content (string): The block default content.
 *     $block (WP_Block): The block instance.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */
if (!function_exists('getUrlContent'))   {
	function getUrlContent($url, $max, $showDate, $showAuthor, $styleType, $showTopic, $useCollection, $collectionName) {
		try  {
			if ($useCollection) {
				// Collections API URL - to test in local replace $url with 'http://host.docker.internal:8081/kotahi/'
				$collections_api_url = $url . 'api/collections.json';
				$collections_response = wp_remote_get($collections_api_url);

				if ( is_wp_error( $collections_response ) ) {
						echo 'Error fetching collections data.';
				}

				$collections_body = wp_remote_retrieve_body( $collections_response );
				$collections_data = json_decode( $collections_body, true );

				if ( empty( $collections_data ) || ! is_array( $collections_data ) ) {
						echo 'No collections data available.';
				}

				if (!empty( $collections_data ))  {
					$collections = $collections_data['collections'];
					$collection = null;

					foreach ($collections as $col) {
							if ($col['formData']['title'] === $collectionName) {
									$collection = $col;
									break;
							}
					}

					$manuscript_ids = !empty($collection['manuscripts']) ? array_map(function($manuscript) {
							return $manuscript['id'];
					}, $collection['manuscripts']) : [];
				}
			}

		// Aricles API URL - to test in local replace $url with 'http://host.docker.internal:8081/kotahi/'
    $articles_api_url = $url . 'api/articles.json';

		// echo $articles_api_url;
    $articles_response = wp_remote_get($articles_api_url);

    if ( is_wp_error( $articles_response ) ) {
        return '<p>Error fetching articles data.</p>';
    }

    $articles_body = wp_remote_retrieve_body( $articles_response );
    $articles_data = json_decode( $articles_body, true );

    if ( empty( $articles_data ) || ! is_array( $articles_data ) ) {
        return '<p>No data available.</p>';
    }

		$articles = !empty($collection)
    ? array_filter($articles_data['articles'], function($article) use ($manuscript_ids) {
        return in_array($article['id'], $manuscript_ids);
    })
    : $articles_data['articles'];

		$output  = '<ul class="kotahi_list '.$styleType.'">';
		$count = 0;
		foreach($articles as $article) {
			if($count < $max) {
				$count = $count + 1;
				$output = $output . '<li class="kotahi_article">';
				$topics = !empty($article['headerInfo']['topics']) ? $article['headerInfo']['topics'] : "";
				$title =  $article['headerInfo']['title'];
				$author = !empty($article['headerInfo']['authorNames']) 
				? implode(", ", array_map(function ($author) {
						return $author['firstName'] . ' ' . $author['lastName'];
				}, $article['headerInfo']['authorNames'])) 
				: "";
				$link_url = $url . 'articles/' .$article['shortId'].'/index.html';
				$publishedOn = $article['headerInfo']['publishedOn'];
				$getDate = new DateTime($publishedOn);
				$date = $getDate->format('M j, Y');
				if($showTopic && $topics && trim($topics) !== "") {
					$output = $output . '<span class="kotahi_topics">' . $topics . "</span>, ";
				}
				if($showAuthor && $author) {
					$output = $output . '<span class="kotahi_author">'.$author . "</span>, ";
				}
				$output = $output . '<a class="kotahi_link" href="'.$link_url . '" target="_blank">' . $title . '</a>';
				if($showDate && $date) {
					$output = $output . ', <span class="kotahi_date">' . $date . '</span>';
				}
				$output = $output . '</li>';	
			}
		}
		$output = $output . '</ul>';
	} catch (Exception $e) {
		$output = '<p class="kotahi_error">Could not load data from Flax.</p>';
	}
		return $output;
	}
}

$header = "";
$url = '';
$willWork = true; // Set this to false if we can't get it to work.
$numberOfPosts = 5;
$showDate = false;
$showAuthor = false;
$showTopic = false;
$useCollection = false;
$collectionName = '';

if (! empty( $attributes['workingUrl'] ) ) {
	$url = $attributes['workingUrl'] ;
} else {
	$url = '';
	$willWork = false;
}

$header = '';
if( ! empty( $attributes['blockHeader'] ) && ! empty( $attributes['showHeader'] ) ) {
	$header = '<h4>' . $attributes['blockHeader'] .'</h4>';
}

if (! empty( $attributes['numberOfPosts'] ) ) {
	$numberOfPosts = $attributes['numberOfPosts'];
} 

if (! empty( $attributes['showDate'] ) ) {
	$showDate = $attributes['showDate'];
} 

if (! empty( $attributes['showAuthor'] ) ) {
	$showAuthor = $attributes['showAuthor'];
} 

if (! empty( $attributes['showTopic'] ) ) {
	$showTopic = $attributes['showTopic'];
} 

if (! empty( $attributes['useCollection'] ) ) {
	$useCollection = $attributes['useCollection'];
} 

if (! empty( $attributes['collectionName'] ) ) {
	$collectionName = $attributes['collectionName'];
} 

$styleType = '';
if (! empty( $attributes['styleType'] ) ) {
	$styleType = $attributes['styleType'];
} 


if($willWork) {
	// Try to download the content.
	$content = getUrlContent( $attributes['workingUrl'], $numberOfPosts, $showDate, $showAuthor, $styleType, $showTopic, $useCollection, $collectionName );
} else {
	$content = `<p>Something is wrong with the settings.</p>`;
}

$block_content = '<div ' . get_block_wrapper_attributes() . '>' . 
	$header . $content . '</div>';

echo wp_kses_post( $block_content );
