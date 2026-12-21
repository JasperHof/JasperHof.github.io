---
layout: page
title: LDAK-KVIK
description: "LDAK-KVIK is fast and powerful mixed-model association analysis (GWAS) for quantitative and binary traits, scaling to biobanks with low memory."
permalink: /
---

# Welcome to LDAK-KVIK

**LDAK-KVIK** is a powerful and computationally efficient method for mixed-model association analysis in genome-wide association studies (GWAS). It is part of the [LDAK](http://www.dougspeed.com) software, which is written in C. LDAK-KVIK has been published in [Nature Genetics](https://www.nature.com/articles/s41588-025-02286-z).

### 🚀 Why use LDAK-KVIK?

When applied to real traits, LDAK-KVIK has **the highest power** among the mixed-model tools we considered, including BOLT-LMM, REGENIE and fastGWA. This is because LDAK-KVIK allows the heritability contributed by each SNP to depend on its minor allele frequency, so it constructs more accurate polygenic scores in Step 1, and therefore finds more associations in Step 2.

 - **Statistical power**: across 40 quantitative UK Biobank traits, LDAK-KVIK found 16% more independent significant loci than linear regression, compared to 15% for BOLT-LMM and 11% for REGENIE
 - **Scalability**: each of these traits (average sample size 349,000) took less than 10 CPU hours and 5 Gb memory to analyse
 - **Saddlepoint approximation**: avoids false positives when analysing rare diseases or [skewed traits](/docs/performance#skewed)
 - **Handles structure**: robust to relatedness and population stratification
 - **Gene-based testing**: uses the single-SNP results, adding less than 5% to the run time

The figure below shows results for simulated data matching the size of [Our Future Health](https://ourfuturehealth.org.uk) (755,000 individuals and 659,000 SNPs).

<img class="zoomable" title="LDAK-KVIK vs REGENIE in Our Future Health-scale data" alt="Power, runtime and memory of LDAK-KVIK and REGENIE for 755,000 individuals and 659,000 SNPs" src="/assets/img/ofh_kvik_regenie.jpg" style="display: block; margin: 0 auto; width: 900px; max-width: 100%">

Results from LDAK-KVIK for 62 UK Biobank traits are available on our [summary statistics](/summaries) page, and polygenic scores based on these are available on [GigaPRS](https://www.gigaprs.com/traits.html).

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
