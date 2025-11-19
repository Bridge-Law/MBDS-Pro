<?php
require_once 'includes/config.php';
require_once 'includes/db.php';

$draft = dbQueryOne("SELECT data FROM drafts WHERE case_id = 21 ORDER BY created_at DESC LIMIT 1");

if ($draft) {
    $data = json_decode($draft['data'], true);

    echo "Case 21 Data Analysis:\n";
    echo "====================\n\n";

    foreach ($data as $module => $moduleData) {
        $size = strlen(json_encode($moduleData));
        echo "$module: " . number_format($size) . " bytes";

        if ($size > 50000) {
            echo " (LARGE!)";
        }
        echo "\n";

        // Check for array sizes
        if (is_array($moduleData)) {
            foreach ($moduleData as $key => $value) {
                if (is_array($value) && count($value) > 100) {
                    echo "  - $key: " . count($value) . " items (MANY!)\n";
                }
            }
        }
    }
}
