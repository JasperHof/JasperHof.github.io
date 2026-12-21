---
layout: page
title: LDAK-KVIK
description: "LDAK-KVIK is fast and powerful mixed-model association analysis (GWAS) for quantitative and binary traits, scaling to biobanks with low memory."
permalink: /
---

# Welcome to LDAK-KVIK

**LDAK-KVIK** is a powerful and computationally efficient method for mixed-model association analysis in genome-wide association studies (GWAS). It is part of the [LDAK](http://www.dougspeed.com) software, which is written in C. LDAK-KVIK has been published in [Nature Genetics](https://www.nature.com/articles/s41588-025-02286-z).

### 🚀 Why use LDAK-KVIK?

LDAK-KVIK is designed to find as many associations as possible, while remaining computationally efficient. In Step 1, it constructs polygenic scores using a more realistic model of genetic architecture than existing mixed-model tools (for example, it allows the heritability contributed by each SNP to depend on its minor allele frequency). The more accurate these polygenic scores, the more associations LDAK-KVIK can detect in Step 2. Meanwhile, LDAK-KVIK reads the genotypes in small chunks, so its memory requirements remain low, even when analysing biobank-scale data.

When we applied LDAK-KVIK to 40 quantitative traits from the UK Biobank (average sample size 349,000), it found 16% more independent, genome-wide significant loci than classical linear regression, and required less than 10 CPU hours and 5 Gb memory to analyse each trait.

The figure below shows an example at the scale of the next generation of biobanks. We simulated a dataset matching the size of the directly genotyped data in [Our Future Health](https://ourfuturehealth.org.uk) (755,000 individuals and 659,000 SNPs), then generated ten quantitative traits. Relative to linear regression, LDAK-KVIK increased the average test statistic of causal SNPs by 38.9%, compared to 18.1% for REGENIE. LDAK-KVIK required 8 Gb memory, compared to 52 Gb for REGENIE, while run times were similar (on average 5.4 and 4.4 hours, respectively).

<img class="zoomable" title="LDAK-KVIK vs REGENIE in Our Future Health-scale data" alt="Power, runtime and memory of LDAK-KVIK and REGENIE for 755,000 individuals and 659,000 SNPs" src="/assets/img/ofh_kvik_regenie.jpg" style="display: block; margin: 0 auto; width: 900px; max-width: 100%">

In addition, LDAK-KVIK:
 - analyses both quantitative and binary traits, and uses a saddlepoint approximation to avoid false positives when analysing rare diseases or skewed traits (see [this example](/docs/performance#skewed))
 - tests whether the data contain relatedness or population structure, and if so, rescales the test statistics accordingly
 - can perform gene-based association analysis using the results from single-SNP analysis, which adds less than 5% to the run time
 - constructs state-of-the-art polygenic scores as part of Step 1

We have used LDAK-KVIK to analyse 62 quantitative traits from the UK Biobank; the results are available on our [summary statistics](/summaries) page. Polygenic scores constructed from GWAS run with LDAK-KVIK are available on [GigaPRS](https://www.gigaprs.com/traits.html).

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
