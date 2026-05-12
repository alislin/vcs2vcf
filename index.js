const { parseCsv } = require('./parsers/csv-parser');
const { parseVcf } = require('./parsers/vcf-parser');
const { findDuplicate } = require('./merger/duplicate-finder');
const { mergeContacts } = require('./merger/contact-merger');
const { generateVcf } = require('./generators/vcf-generator');

async function main() {
    const args = process.argv.slice(2);

    if (args.length < 2) {
        console.log('用法: node index.js <csv文件> <输出vcf文件> [原vcf文件]');
        console.log('示例:');
        console.log('  node index.js contacts.csv output.vcf');
        console.log('  node index.js contacts.csv output.vcf existing.vcf');
        process.exit(1);
    }

    const csvPath = args[0];
    const outputPath = args[1];
    const existingVcfPath = args[2];

    console.log('正在解析 CSV 文件...');
    const newContacts = await parseCsv(csvPath);
    console.log(`CSV 中共有 ${newContacts.length} 个联系人`);

    let mergedContacts = [];
    let mergedCount = 0;
    let addedCount = 0;

    if (existingVcfPath) {
        console.log('正在解析原 VCF 文件...');
        const existingContacts = parseVcf(existingVcfPath);
        console.log(`原 VCF 中共有 ${existingContacts.length} 个联系人`);

        mergedContacts = [...existingContacts];

        console.log('正在合并联系人...');
        for (const newContact of newContacts) {
            const duplicateIndex = findDuplicate(newContact, mergedContacts);

            if (duplicateIndex !== -1) {
                mergedContacts[duplicateIndex] = mergeContacts(mergedContacts[duplicateIndex], newContact);
                mergedCount++;
            } else {
                mergedContacts.push(newContact);
                addedCount++;
            }
        }
    } else {
        mergedContacts = newContacts;
        addedCount = newContacts.length;
    }

    console.log('正在生成 VCF 文件...');
    generateVcf(mergedContacts, outputPath);

    console.log('\n=== 合并完成 ===');
    console.log(`合并重复: ${mergedCount} 个`);
    console.log(`新增联系人: ${addedCount} 个`);
    console.log(`总计: ${mergedContacts.length} 个`);
    console.log(`输出文件: ${outputPath}`);
}

main().catch(err => {
    console.error('错误:', err.message);
    process.exit(1);
});
