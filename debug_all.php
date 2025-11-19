<?php
$json = file_get_contents('c:\xampp\htdocs\MBDS - Calculator\debug_draft.json');
$data = json_decode($json, true);

if ($data) {
    echo "Top-level keys:\n";
    foreach ($data as $key => $value) {
        $size = strlen(json_encode($value));
        echo "- $key: " . number_format($size) . " bytes";
        if ($size > 100000) {
            echo " (HUGE!)";
        }
        echo "\n";

        // If huge, show second level
        if ($size > 100000 && is_array($value)) {
            foreach ($value as $subkey => $subvalue) {
                $subsize = strlen(json_encode($subvalue));
                if ($subsize > 10000) {
                    echo "  - $subkey: " . number_format($subsize) . " bytes\n";
                }
            }
        }
    }
}
