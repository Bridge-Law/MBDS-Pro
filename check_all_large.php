<?php
require_once 'includes/config.php';
require_once 'includes/db.php';

$largeDrafts = dbQuery("SELECT id, case_id, draft_name, LENGTH(data) as size FROM drafts WHERE LENGTH(data) > 10000 ORDER BY LENGTH(data) DESC");

echo "Drafts larger than 10KB:\n";
echo "========================\n\n";

foreach ($largeDrafts as $draft) {
    echo "Draft ID {$draft['id']} (Case {$draft['case_id']}): " . number_format($draft['size']) . " bytes\n";

    $data = dbQueryOne("SELECT data FROM drafts WHERE id = ?", [$draft['id']]);
    if ($data) {
        $decoded = json_decode($data['data'], true);

        foreach ($decoded as $module => $moduleData) {
            $size = strlen(json_encode($moduleData));
            if ($size > 10000) {
                echo "  - $module: " . number_format($size) . " bytes\n";

                // Check arrays
                if (is_array($moduleData)) {
                    foreach ($moduleData as $key => $value) {
                        if (is_array($value)) {
                            $count = count($value);
                            if ($count > 50) {
                                echo "    - $key: $count items\n";
                            }
                        }
                    }
                }
            }
        }
    }
    echo "\n";
}
