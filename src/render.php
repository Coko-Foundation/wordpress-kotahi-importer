<?php
if (!function_exists('str_get_html'))   {
	include('simplehtmldom_1_9_1/simple_html_dom.php');
}

if (!function_exists('enqueue_kotahi_stylesheet')) {
	function  enqueue_kotahi_stylesheet() {
		wp_enqueue_style('wordpress-kotahi-importer', plugin_dir_url(__FILE__) . 'style.css');
	}
}

if (!function_exists('kotahi_importer_inline_styles')) {
	function kotahi_importer_inline_styles() {
		?>
		<style>
		  .nobullets { list-style-type: none; padding-inline: 0; }
		  .orderedlist { list-style-type: decimal; }
		  .blocks { list-style-type: none; display: flex; flex-wrap: wrap; margin: 0; padding: 0; gap: 1em; }
		  .blocks li { display: flex; flex-direction: column; margin: 0; padding: 0; padding: 1em; border: 1px solid #ccc; border-radius: 5px; width: 40%; }
		  .kotahi_author:after { content: ", "; margin-right: 0; }
		  .kotahi_date:before { content: ", "; margin-right: 0; }
		  .blocks .kotahi_author:after { content: ""; }
		  .blocks .kotahi_date:before { content: ""; }
		</style>
		<?php
	}
}

if (!function_exists('getPublishedManuscriptsForGroup')) {
	function getPublishedManuscriptsForGroup($groupId, $serverUrl) {
		$graphqlQuery = [
			'query' => 'query GetPublishedManuscripts($groupId: ID!) {
				publishedManuscripts(groupId: $groupId) {
					manuscripts {
						id
						published
						submission
						authors {
							firstName
							lastName
						}
						shortId
					}
				}
			}',
			'variables' => ['groupId' => $groupId]
		];
	
		$headers = [
			'Content-Type: application/json',
			'Accept: application/json'
		];
	
		$ch = curl_init();
		curl_setopt($ch, CURLOPT_URL, $serverUrl . '/graphql');
		curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
		curl_setopt($ch, CURLOPT_POST, 1);
		curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($graphqlQuery));
		curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
	
		$response = curl_exec($ch);

		if ($response === false) {
			echo "cURL Error: ".curl_error($ch);
		}

		curl_close($ch);
	
		$data = json_decode($response, true);
	
		if (!isset($data['data']['publishedManuscripts']['manuscripts'])) {
			return ['success' => false, 'data' => []];
		}
	
		return ['success' => true, 'data' => $data['data']['publishedManuscripts']['manuscripts']];
	}
}

if (!function_exists("parseToIsoTimestamp")) {
	function parseToIsoTimestamp($dateString) {
		$formats = ['m.d.Y', 'm.d.y'];

		foreach ($formats as $format) {
			$date = DateTime::createFromFormat($format, $dateString, new DateTimeZone('UTC'));
			if ($date) {
				$year = (int)$date->format('Y');
				
				if ($year < 100) {
					$date->setDate(2000 + $year, (int)$date->format('m'), (int)$date->format('d'));
				}

				return $date->format('Y-m-d\TH:i:s.v\Z');
			}
		}

		return null;
	}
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
	function getUrlContent($url, $groupId, $flaxUrl, $limitPosts, $max, $showDate, $showAuthor, $styleType, $orderBy) {
		try {
			$manuscripts = getPublishedManuscriptsForGroup($groupId, $url);

			if (!$manuscripts['success']) {
				throw new Exception('Could not load data from Kotahi API.');
			}

			foreach ($manuscripts['data'] as &$manuscript) {
				$manuscript['date'] = $manuscript['published'] ?? null;

				$submission = json_decode($manuscript['submission']);

				if (property_exists($submission, 'datePublished')) {
					$parsedDate = parseToIsoTimestamp($submission->{'datePublished'});

					if ($parsedDate) {
						$manuscript['date'] = $parsedDate;
					}
				}

				echo "manuscript['date']".$manuscript['date']."<br/>";
			}
			
			unset($manuscript);

			usort($manuscripts['data'], function($a, $b) use ($orderBy) {
				$aDate = isset($a['date']) ? strtotime($a['date']) : 0;
				$bDate = isset($b['date']) ? strtotime($b['date']) : 0;
			
				return $orderBy === 'ascending' ? $aDate <=> $bDate : $bDate <=> $aDate;
			});

			$output = '<ul class="kotahi_list '.$styleType.'">';
			$count = 0;

			foreach($manuscripts['data'] as $manuscript) {
				if (!$limitPosts || $count < $max) {
					$count = $count + 1;
					$output = $output.'<li class="kotahi_article">';

					$submission = json_decode($manuscript['submission']);
					$title = $submission->{'$title'};
					$doi = '';
					$status = '';
					$authors = [];
					$version = "";

					if (property_exists($submission, '$doi')) {
						$doi = $submission->{'$doi'};
					}

					if (property_exists($submission, 'status')) {
						$status = $submission->{'status'};
					}

					if (property_exists($submission, '$authors')) {
						$authors = $submission->{'$authors'};
					}

					if (property_exists($submission, 'version')) {
						$version = $submission->{'version'};
					}

					
					$author = '';
					$authorCount = count($authors);
					$i = 0;

					if ($authorCount > 1) {
						$author = $authors[0]->firstName." ".$authors[0]->lastName." et al.";
					} else {
						foreach($authors as $authorElement) {
							$i++;
							$author = $author.$authorElement->firstName." ".$authorElement->lastName;

							if ($i < $authorCount) {
								$author = $author.', ';
							}
						}
					}

					$url = $flaxUrl.'/'.$manuscript['shortId'].'/index.html';
					$date = $manuscript['date'];

					// echo "manuscript date".$manuscript['published'];

					if ($showAuthor && $author && $styleType != 'blocks') {
						$output = $output.'<span class="kotahi_author">'.$author.'</span>';
					}

					$output = $output . '<a class="kotahi_link" href="'.$url . '" target="_blank">' . $title . '</a>';

					if ($showAuthor && $author && $styleType == 'blocks') {
						$output = $output.'<span class="kotahi_author">'.$author.'</span>';
					}

					if ($version != '') {
						$output = $output.'<span class="kotahi_version">Version '.$version.'</span>';
					}

					if ($doi != '') {
						$output = $output.'<span class="kotahi_doi">'.$doi.'</span>';
					}

					if ($showDate && $date) {
						$timestamp = strtotime($date); 
						if ($timestamp) {
							$formattedDate = date('F j, Y', $timestamp);
							$output .= '<span class="kotahi_date">' . $formattedDate . '</span>';
						} 
					}

					if ($status != '') {
						$output = $output.'<span class="kotahi_status">'.$status.'</span>';
					}

					$output = $output . '</li>';	
				}
			}

			$output = $output.'</ul>';
		} catch (Exception $e) {
			$output = '<p class="kotahi_error">Could not load data from Kotahi API.</p>';
		}
			
		return $output;
		
	}
}

$header = "";
$url = '';
$willWork = true; // Set this to false if we can't get it to work.
$limitNumberOfPosts = false;
$numberOfPosts = 5;
$showDate = false;
$showAuthor = false;
$orderBy = 'descending';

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

if (! empty( $attributes['limitNumberOfPosts'] ) ) {
	$limitNumberOfPosts = $attributes['limitNumberOfPosts'];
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

$styleType = '';
if (! empty( $attributes['styleType'] ) ) {
	$styleType = $attributes['styleType'];
} 

if (! empty( $attributes['orderBy'])) {
	$orderBy = $attributes['orderBy'];
}

add_action('wp_enqueue_scripts', 'enqueue_kotahi_stylesheet');

add_action('wp_head', 'kotahi_importer_inline_styles');


if($willWork) {
	// Try to download the content.
	$content = getUrlContent( $attributes['workingUrl'], $attributes['groupId'], $attributes['flaxUrl'], $limitNumberOfPosts, $numberOfPosts, $showDate, $showAuthor, $styleType, $orderBy );
} else {
	$content = `<p>Something is wrong with the settings.</p>`;
}

$block_content = '<div ' . get_block_wrapper_attributes() . '>' . 
	$header . $content . '</div>';

echo wp_kses_post( $block_content );
