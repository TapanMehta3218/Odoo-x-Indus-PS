$ErrorActionPreference = 'Stop'
$base = 'http://localhost:3000/api'
$uid = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$email = "qa+$uid@example.com"

function Step($name, [scriptblock]$action) {
  try {
    $result = & $action
    Write-Host "PASS: $name"
    return [PSCustomObject]@{ Step=$name; Status='PASS'; Detail=($result | ConvertTo-Json -Compress -Depth 6) }
  } catch {
    Write-Host "FAIL: $name -> $($_.Exception.Message)"
    return [PSCustomObject]@{ Step=$name; Status='FAIL'; Detail=$_.Exception.Message }
  }
}

$results = @()
$results += Step 'health' { Invoke-RestMethod "$base/health" -Method Get }

$register = Invoke-RestMethod "$base/auth/register" -Method Post -ContentType 'application/json' -Body (@{name='QA User';email=$email;password='Password123!';role='admin'} | ConvertTo-Json)
$results += [PSCustomObject]@{ Step='auth/register'; Status=($(if($register.success){'PASS'}else{'FAIL'})); Detail='' }

$login = Invoke-RestMethod "$base/auth/login" -Method Post -ContentType 'application/json' -Body (@{email=$email;password='Password123!'} | ConvertTo-Json)
$token = $login.data.token
$headers = @{ Authorization = "Bearer $token" }
$results += [PSCustomObject]@{ Step='auth/login'; Status=($(if($login.success -and $token){'PASS'}else{'FAIL'})); Detail='' }

$results += Step 'auth/me' { Invoke-RestMethod "$base/auth/me" -Headers $headers -Method Get }

$category = (Invoke-RestMethod "$base/categories" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{category_name="Raw-$uid";description='Raw'} | ConvertTo-Json)).data
$uom = (Invoke-RestMethod "$base/uom" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{unit_name="Piece-$uid";abbreviation='PC'} | ConvertTo-Json)).data
$warehouse = (Invoke-RestMethod "$base/warehouses" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{warehouse_name="Main-$uid";short_code="W$uid";address='Addr'} | ConvertTo-Json)).data
$loc1 = (Invoke-RestMethod "$base/locations" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{warehouse_id=$warehouse.warehouse_id;location_name="RackA-$uid";short_code='RA'} | ConvertTo-Json)).data
$loc2 = (Invoke-RestMethod "$base/locations" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{warehouse_id=$warehouse.warehouse_id;location_name="RackB-$uid";short_code='RB'} | ConvertTo-Json)).data
$supplier = (Invoke-RestMethod "$base/suppliers" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{supplier_name="Supplier-$uid";contact_email='s@example.com';phone='111'} | ConvertTo-Json)).data
$customer = (Invoke-RestMethod "$base/customers" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{customer_name="Customer-$uid";email='c@example.com';phone='222'} | ConvertTo-Json)).data
$product = (Invoke-RestMethod "$base/products" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{name="Steel-$uid";sku="STL-$uid";category_id=$category.category_id;uom_id=$uom.uom_id;unit_cost=10;reorder_level=5} | ConvertTo-Json)).data
$results += [PSCustomObject]@{ Step='master-data-create'; Status='PASS'; Detail='' }

$receipt = (Invoke-RestMethod "$base/receipts" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{supplier_id=$supplier.supplier_id;warehouse_id=$warehouse.warehouse_id;scheduled_at='2026-03-20'} | ConvertTo-Json)).data
$null = Invoke-RestMethod "$base/receipts/$($receipt.receipt_id)/items" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{product_id=$product.product_id;location_id=$loc1.location_id;quantity=50;unit_cost=9} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/receipts/$($receipt.receipt_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='waiting'} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/receipts/$($receipt.receipt_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='ready'} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/receipts/$($receipt.receipt_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='done'} | ConvertTo-Json)
$results += [PSCustomObject]@{ Step='receipt-workflow'; Status='PASS'; Detail='' }

$delivery = (Invoke-RestMethod "$base/deliveries" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{customer_id=$customer.customer_id;warehouse_id=$warehouse.warehouse_id;delivery_type='standard'} | ConvertTo-Json)).data
$null = Invoke-RestMethod "$base/deliveries/$($delivery.delivery_id)/items" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{product_id=$product.product_id;location_id=$loc1.location_id;quantity=10} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/deliveries/$($delivery.delivery_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='waiting'} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/deliveries/$($delivery.delivery_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='ready'} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/deliveries/$($delivery.delivery_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='done'} | ConvertTo-Json)
$results += [PSCustomObject]@{ Step='delivery-workflow'; Status='PASS'; Detail='' }

$transfer = (Invoke-RestMethod "$base/transfers" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{from_location_id=$loc1.location_id;to_location_id=$loc2.location_id} | ConvertTo-Json)).data
$null = Invoke-RestMethod "$base/transfers/$($transfer.transfer_id)/items" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{product_id=$product.product_id;quantity=5} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/transfers/$($transfer.transfer_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='waiting'} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/transfers/$($transfer.transfer_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='ready'} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/transfers/$($transfer.transfer_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='done'} | ConvertTo-Json)
$results += [PSCustomObject]@{ Step='transfer-workflow'; Status='PASS'; Detail='' }

$adjustment = (Invoke-RestMethod "$base/adjustments" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{location_id=$loc2.location_id;reason='cycle count'} | ConvertTo-Json)).data
$null = Invoke-RestMethod "$base/adjustments/$($adjustment.adjustment_id)/items" -Headers $headers -Method Post -ContentType 'application/json' -Body (@{product_id=$product.product_id;counted_quantity=30;system_quantity=35} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/adjustments/$($adjustment.adjustment_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='waiting'} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/adjustments/$($adjustment.adjustment_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='ready'} | ConvertTo-Json)
$null = Invoke-RestMethod "$base/adjustments/$($adjustment.adjustment_id)/status" -Headers $headers -Method Patch -ContentType 'application/json' -Body (@{status='done'} | ConvertTo-Json)
$results += [PSCustomObject]@{ Step='adjustment-workflow'; Status='PASS'; Detail='' }

$readChecks = @(
  "$base/products", "$base/products/search?sku=STL", "$base/warehouses", "$base/warehouses/$($warehouse.warehouse_id)/locations",
  "$base/locations", "$base/suppliers", "$base/customers", "$base/receipts", "$base/deliveries", "$base/transfers", "$base/adjustments",
  "$base/stock", "$base/stock/product/$($product.product_id)", "$base/stock/location/$($loc1.location_id)",
  "$base/dashboard/kpis", "$base/dashboard/low-stock", "$base/dashboard/movements", "$base/ledger"
)

foreach ($url in $readChecks) {
  $results += Step "GET $url" { Invoke-RestMethod $url -Headers $headers -Method Get | Out-Null; @{ok=$true} }
}

$results | Format-Table -AutoSize
$failed = ($results | Where-Object { $_.Status -ne 'PASS' }).Count
Write-Host "FAILED_COUNT=$failed"
if ($failed -gt 0) { exit 1 }
