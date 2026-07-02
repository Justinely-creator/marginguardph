const ExcelJS = require('exceljs')
const path = require('path')

async function generate() {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'MarginGuard PH'
  wb.created = new Date()

  // ── Hidden sheet with category values (used as dropdown source) ──────────
  const listSheet = wb.addWorksheet('__Categories', { state: 'veryHidden' })
  const categories = [
    'fashion',
    'electronics',
    'beauty',
    'home_living',
    'groceries',
    'mom_baby',
    'pet_supplies',
    'hobbies_collectibles',
    'automotive',
    'others'
  ]
  const categoryLabels = {
    fashion: 'Fashion & Apparel',
    electronics: 'Electronics & Gadgets',
    beauty: 'Health & Beauty',
    home_living: 'Home & Living',
    groceries: 'Groceries & Food',
    mom_baby: 'Mom & Baby',
    pet_supplies: 'Pet Supplies',
    hobbies_collectibles: 'Hobbies, Toys & Media',
    automotive: 'Automotive & Motorcycle',
    others: 'General / Other Categories'
  }
  // Write labels to the hidden sheet so the dropdown shows friendly names
  categories.forEach((slug, i) => {
    listSheet.getCell(`A${i + 1}`).value = slug
    listSheet.getCell(`B${i + 1}`).value = categoryLabels[slug]
  })

  // ── Main template sheet ──────────────────────────────────────────────────
  const ws = wb.addWorksheet('Template')

  // Column definitions (Appended Dami as Column E)
  ws.columns = [
    { header: 'Pangalan ng Produkto', key: 'name',     width: 32 },
    { header: 'Presyong Gastos (PHP)', key: 'cost',    width: 22 },
    { header: 'Presyong Benta (PHP)',  key: 'sell',    width: 22 },
    { header: 'Kategorya',            key: 'category', width: 22 },
    { header: 'Dami',                 key: 'quantity', width: 12 }
  ]

  // ── Header row styling ───────────────────────────────────────────────────
  const headerRow = ws.getRow(1)
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E293B' }, // dark slate
    }
    cell.alignment = { vertical: 'middle', horizontal: 'center' }
    cell.border = {
      bottom: { style: 'thin', color: { argb: 'FF334155' } },
    }
  })
  headerRow.height = 28

  // ── Sample data rows with Dami = 1 ───────────────────────────────────────
  const samples = [
    { name: 'Oversized Tee',        cost: 150,  sell: 350,  category: 'fashion',              quantity: 1 },
    { name: 'Wireless Earbuds',     cost: 1200, sell: 3499, category: 'electronics',          quantity: 1 },
    { name: 'Vitamin C Serum',      cost: 350,  sell: 850,  category: 'beauty',               quantity: 1 },
    { name: 'Throw Pillow Set',     cost: 400,  sell: 1200, category: 'home_living',          quantity: 1 },
    { name: 'Instant Noodles Pack', cost: 80,   sell: 150,  category: 'groceries',            quantity: 1 },
    { name: 'Baby Wet Wipes',       cost: 120,  sell: 299,  category: 'mom_baby',             quantity: 1 },
    { name: 'Pet Kibbles Bag',      cost: 450,  sell: 899,  category: 'pet_supplies',         quantity: 1 },
    { name: 'Anime Action Figure',  cost: 1100, sell: 2450, category: 'hobbies_collectibles', quantity: 1 },
    { name: 'Motorcycle Brake Pad', cost: 180,  sell: 399,  category: 'automotive',           quantity: 1 },
    { name: 'Package Tape Roll',    cost: 25,   sell: 65,   category: 'others',               quantity: 1 }
  ]

  samples.forEach((s, i) => {
    const row = ws.addRow([s.name, s.cost, s.sell, s.category, s.quantity])
    const isEven = i % 2 === 0
    row.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isEven ? 'FFF8FAFC' : 'FFFFFFFF' },
      }
      cell.alignment = { vertical: 'middle' }
    })
    // Right-align numeric cells
    row.getCell(2).alignment = { horizontal: 'right', vertical: 'middle' }
    row.getCell(3).alignment = { horizontal: 'right', vertical: 'middle' }
    row.getCell(5).alignment = { horizontal: 'right', vertical: 'middle' }
    row.height = 22
  })

  // ── Data validation: dropdown on Kategorya column (D2:D1000) ────────────
  const dropdownFormula = `"${categories.join(',')}"`

  for (let rowNum = 2; rowNum <= 1000; rowNum++) {
    ws.getCell(`D${rowNum}`).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: [dropdownFormula],
      showDropDown: false,        // false = arrow is VISIBLE in Excel
      showErrorMessage: true,
      errorStyle: 'warning',
      errorTitle: 'Di-wastong Kategorya',
      error: `Pumili lamang mula sa listahan: ${categories.join(', ')}`,
      showInputMessage: true,
      promptTitle: 'Kategorya',
      prompt: 'Piliin ang kategorya ng produkto mula sa dropdown.',
    }
  }

  // ── Freeze the header row ─────────────────────────────────────────────────
  ws.views = [{ state: 'frozen', ySplit: 1 }]

  // ── Write file ────────────────────────────────────────────────────────────
  const outputPath = path.join(__dirname, '..', 'public', 'MarginGuard_Bulk_Template.xlsx')
  await wb.xlsx.writeFile(outputPath)
  console.log('✅  Template written to:', outputPath)
}

generate().catch(err => {
  console.error('❌  Failed:', err)
  process.exit(1)
})
