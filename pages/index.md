---
layout: page
title: LDAK-KVIK
description: "LDAK-KVIK is fast and powerful mixed-model association analysis (GWAS) for quantitative and binary traits, scaling to biobanks with low memory."
permalink: /
---

# Welcome to LDAK-KVIK

**LDAK-KVIK** is a powerful and computationally efficient method for mixed-model association analysis in genome-wide association studies (GWAS). It is part of the [LDAK](http://www.dougspeed.com) software, which is written in C. LDAK-KVIK has been published in [Nature Genetics](https://www.nature.com/articles/s41588-025-02286-z).

### 🚀 Why use LDAK-KVIK?

LDAK-KVIK uses a more realistic model of genetic architecture than standard mixed-model tools: it estimates how per-SNP heritability depends on minor allele frequency, and uses an elastic net prior distribution for SNP effect sizes. This results in more accurate polygenic scores in step 1, and therefore more associations in step 2, while computational demands remain low.

<div style="display:flex; flex-wrap:wrap; gap:1rem; margin:1rem 0 1.5rem 0;">
<div style="flex:1 1 180px; border:1px solid #ddd; border-radius:6px; padding:0.8rem 1rem;"><div style="font-size:1.8rem; font-weight:bold; color:#30638e;">16%</div>more independent genome-wide significant loci than linear regression, across 40 quantitative UK Biobank traits</div>
<div style="flex:1 1 180px; border:1px solid #ddd; border-radius:6px; padding:0.8rem 1rem;"><div style="font-size:1.8rem; font-weight:bold; color:#30638e;">&lt;10 CPU hours</div>and 5 Gb memory to analyse genome-wide data for 350,000 individuals</div>
<div style="flex:1 1 180px; border:1px solid #ddd; border-radius:6px; padding:0.8rem 1rem;"><div style="font-size:1.8rem; font-weight:bold; color:#30638e;">18%</div>more significant genes than LDAK-GBAT in gene-based analysis of the same 40 traits</div>
</div>

<img class="zoomable" title="LDAK-KVIK in the UK Biobank" alt="Number of significant loci found by LDAK-KVIK and other mixed-model tools for 40 quantitative UK Biobank traits" src="/assets/img/ukbb_power_poster_with_bolt-1.png" style="display: block; margin: 0 auto; width: 800px; max-width: 100%">

*Number of independent genome-wide significant loci found for 40 quantitative UK Biobank traits, relative to fastGWA, against the SNP heritability of each trait. Gains from LDAK-KVIK increase with heritability. See [Performance](/docs/performance) for details.*

 - **Biobank scale**: memory stays around 5 Gb because genotypes are read in chunks; a dataset of 1 million individuals took on average 25 CPU hours, and testing 9 million imputed SNPs instead of 690,000 increased run time from 8 to 10 CPU hours
 - **Quantitative and binary traits**: a fast saddlepoint approximation controls type 1 error for diseases with few cases and for rare variants
 - **Related and diverse samples**: a built-in test for structure decides whether test statistics need rescaling; LDAK-KVIK controlled type 1 error in family, twin and multi-ancestry data
 - **Gene-based tests included**: step 3 reuses the single-SNP results and adds less than 5% to the run time
 - **Polygenic scores as a by-product**: step 1 also reports genome-wide SNP effect sizes, which give state-of-the-art polygenic scores

Ready-made results are available for 62 quantitative UK Biobank traits on our [summary statistics](/summaries) page, and polygenic scores built from GWAS run with LDAK-KVIK are available on [GigaPRS](https://www.gigaprs.com/traits.html).

To download LDAK, please visit our [downloads](/docs/downloads) page. Example code for LDAK-KVIK can be found on the [example code](/docs/example) page. An overview of the steps involved in the LDAK-KVIK algorithm is included on the [LDAK-KVIK steps](/docs/assoc/singlesnp) page.

Stay updated with the latest developments regarding LDAK software by signing up for the [LDAK mailing list](https://dougspeed.com/downloads/).

### 🔧 Example code

**LDAK-KVIK** is run in three steps:

1. Compute polygenic risk scores (PRS) using an elastic net model
2. Run single-SNP association analysis using PRS as an offset
3. Conduct gene-based analysis using summary statistics

Example command lines are:

```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno phenofile --covar covfile --max-threads 4
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno phenofile --covar covfile --max-threads 4
./{{ site.ldak_linux }} --kvik-step3 kvik --bfile data --genefile genefile --max-threads 4
```

The main output files are:
 -  `kvik.step2.assoc` (results from single-SNP association analysis)
 -  `kvik.step3.remls.all` (results from gene-based association analysis)

### 💻 Getting started

LDAK is available for Linux and Mac. On the [Downloads](/docs/downloads) page, we list several options for loading or installing the LDAK software. Explore [example code](/docs/example) and a detailed overview of the [KVIK algorithm](/docs/technical) to get started.

<!-- 
It is also possible to install the Linux-version of LDAK via [conda](http://anaconda.org/genomedk/ldak5) using the following command:
```
conda install genomedk::ldak6
```
-->
### 📄 How to cite

{% include cite.md %}

### ❓ Questions or issues

If you have questions or run into issues, please [open an issue on GitHub](https://github.com/dougspeed/LDAK/issues).

<script src="{{ '/assets/js/image-zoom.js' | relative_url }}"></script>
