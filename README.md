# CSV to VCF 联系人转换工具

将 Outlook/Excel 导出的 CSV 通讯录转换为华为手机兼容的 VCF (vCard 2.1) 格式，支持与现有 VCF 文件合并去重。

## 功能特性

- CSV 联系人数据解析（支持 Outlook 导出格式）
- VCF 文件解析（支持华为扩展字段）
- 智能去重：按电话号码或姓名匹配重复联系人
- 字段合并：合并重复联系人的所有信息（电话、邮箱、备注等）
- 华为手机兼容：生成包含 `X-HW-*` 扩展字段的标准 vCard 2.1 格式
- UTF-8 编码 + Quoted-Printable 编码，完美支持中文

## 安装

```bash
npm install
```

## 使用方法

### 基本用法

```bash
# 仅转换 CSV 为 VCF
node index.js <csv文件> <输出vcf文件>

# 合并 CSV 与现有 VCF（自动去重）
node index.js <csv文件> <输出vcf文件> <原vcf文件>
```

### 示例

```bash
# 转换
node index.js contacts.csv output.vcf

# 合并去重
node index.js contacts.csv merged.vcf existing.vcf
```

### 命令行参数

| 参数 | 必填 | 说明 |
|------|------|------|
| `<csv文件>` | 是 | Outlook 导出的 CSV 联系人文件路径 |
| `<输出vcf文件>` | 是 | 生成的 VCF 文件输出路径 |
| `<原vcf文件>` | 否 | 现有的 VCF 文件路径，用于合并去重 |

## 输出示例

```
正在解析 CSV 文件...
CSV 中共有 235 个联系人
正在解析原 VCF 文件...
原 VCF 中共有 179 个联系人
正在合并联系人...
正在生成 VCF 文件...

=== 合并完成 ===
合并重复: 31 个
新增联系人: 204 个
总计: 383 个
输出文件: data/he/contacts-merged.vcf
```

## 重复判断规则

1. **优先按电话号码判断** - 提取所有电话号码（去除空格、横杠等分隔符），任意号码相同即判定为重复
2. **无电话时按姓名判断** - 如果联系人没有电话号码，则按显示名称（FN）判断是否重复

## 字段合并策略

| 字段 | 合并策略 |
|------|----------|
| 姓名 (FN) | 保留原 VCF 的值 |
| 电话号码 | 合并去重，保留所有不重复的号码 |
| 邮箱 | 合并去重 |
| 公司 (ORG) | 优先保留非空值 |
| 职位 (TITLE) | 优先保留非空值 |
| 生日 (BDAY) | 优先保留非空值 |
| 备注 (NOTE) | 合并内容（用 ` | ` 分隔） |
| 华为扩展字段 | 保留原值 |
| UID | 保留原值，新增联系人自动生成 |

## 支持的 CSV 字段

| CSV 列名 | 映射到 VCF |
|----------|-----------|
| First Name | FN, N (Given) |
| Middle Name | N (Middle) |
| Last Name | N (Family) |
| Title | N (Prefix) |
| Suffix | N (Suffix) |
| Nickname | NICKNAME |
| Mobile Phone | TEL;CELL |
| Home Phone | TEL;HOME |
| Business Phone | TEL;WORK |
| Car Phone | TEL;CAR |
| Other Phone | TEL;OTHER |
| Pager | TEL;PAGER |
| Business Fax | TEL;FAX,WORK |
| Home Fax | TEL;FAX,HOME |
| E-mail Address | EMAIL |
| Company | ORG |
| Job Title | TITLE |
| Birthday | BDAY |
| Notes | NOTE |

## 项目结构

```
vcf/
├── index.js                    # 主入口
├── utils/
│   └── decoder.js              # 编解码工具（QP编码、电话标准化）
├── parsers/
│   ├── csv-parser.js           # CSV 解析器
│   └── vcf-parser.js           # VCF 解析器
├── merger/
│   ├── duplicate-finder.js     # 重复联系人检测
│   └── contact-merger.js       # 联系人字段合并
├── generators/
│   └── vcf-generator.js        # VCF 文件生成
├── __tests__/                  # 单元测试
│   ├── fixtures/               # 测试数据
│   ├── decoder.test.js
│   ├── csv-parser.test.js
│   ├── vcf-parser.test.js
│   ├── duplicate-finder.test.js
│   ├── contact-merger.test.js
│   └── vcf-generator.test.js
└── package.json
```

## 运行测试

```bash
npm test
```

## 依赖

| 包 | 用途 |
|----|------|
| csv-parser | CSV 文件解析 |
| quoted-printable | Quoted-Printable 编码/解码 |
| iconv-lite | 字符编码转换（UTF-8） |
| jest | 单元测试框架 |
