<?php
if (!function_exists('str_get_html'))   {
	include('simplehtmldom_1_9_1/simple_html_dom.php');
}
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
	function getUrlContent($url, $max, $showDate, $showAuthor, $styleType, $showTopic) {
		// This works for remote, not for local!
		try  {
		$string = @file_get_contents($url);
		if($string === FALSE) {
			throw new Exception('Could not load data from Flax.');
		}
		// echo $string;
		$html = str_get_html($string);
		$output  = '<ul class="kotahi_list '.$styleType.'">';
		$count = 0;
		foreach($html->find('article') as $article) {
			if($count < $max) {
				$count = $count + 1;
				$output = $output . '<li class="kotahi_article">';
				$topics = $article->find('.topics', 0)->plaintext;
				$title = $article->find('.article-title', 0)->plaintext;
				$author = $article->find('.author-name', 0)->plaintext;
				/* TODO: add the base URL to this! */
				$url = $article->find('.article-title a', 0)->href;
				$date = $article->find('time', 0)->plaintext;
				if($showTopic && $topics && trim($topics) !== "") {
					$output = $output . '<span class="kotahi_topics">' . $topics . "</span>, ";
				}
				if($showAuthor && $author) {
					$output = $output . '<span class="kotahi_author">'.$author . "</span>, ";
				}
				$output = $output . '<a class="kotahi_link" href="'.$url . '" target="_blank">' . $title . '</a>';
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

$styleType = '';
if (! empty( $attributes['styleType'] ) ) {
	$styleType = $attributes['styleType'];
} 


if($willWork) {
	// Try to download the content.
	$content = getUrlContent( $attributes['workingUrl'], $numberOfPosts, $showDate, $showAuthor, $styleType, $showTopic );
} else {
	$content = `<p>Something is wrong with the settings.</p>`;
}

$block_content = '<div ' . get_block_wrapper_attributes() . '>' . 
	$header . $content . '</div>';

echo wp_kses_post( $block_content );
