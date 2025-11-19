<?php
// Simple debug script to check if carriers page loads properly
?>
<!DOCTYPE html>
<html>
<head>
    <title>Debug Carriers Page</title>
    <style>
        body { font-family: monospace; padding: 20px; }
        .success { color: green; }
        .error { color: red; }
        pre { background: #f5f5f5; padding: 10px; border: 1px solid #ddd; }
    </style>
</head>
<body>
    <h1>Carriers Page Debug</h1>

    <h2>File Check</h2>
    <ul>
        <li>carriers.php exists: <?php echo file_exists('public_html/carriers.php') ? '<span class="success">YES</span>' : '<span class="error">NO</span>'; ?></li>
        <li>carriers-page.js exists: <?php echo file_exists('js/carriers-page.js') ? '<span class="success">YES</span>' : '<span class="error">NO</span>'; ?></li>
        <li>custom.css exists: <?php echo file_exists('css/custom.css') ? '<span class="success">YES</span>' : '<span class="error">NO</span>'; ?></li>
    </ul>

    <h2>Test Button HTML</h2>
    <div style="border: 2px solid #000; padding: 20px; background: white;">
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
            <h2 class="m-0">Insurance Carrier Management</h2>
            <button class="btn btn-primary" id="addNewCarrierBtn" style="background: blue; color: white; padding: 10px 20px;">
                + Add New Carrier
            </button>
        </div>
    </div>

    <h2>Bootstrap Check</h2>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <div class="mt-3">
        <button class="btn btn-primary">Test Bootstrap Button</button>
    </div>

    <script>
        console.log('Button element:', document.getElementById('addNewCarrierBtn'));
        console.log('Button visible:', document.getElementById('addNewCarrierBtn')?.offsetWidth > 0);
    </script>
</body>
</html>
