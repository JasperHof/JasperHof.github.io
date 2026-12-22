---
layout: page
title: LDAK-KVIK
description: "LDAK-KVIK is fast and powerful mixed-model association analysis (GWAS) for quantitative and binary traits, scaling to biobanks with low memory."
permalink: /
---

# LDAK-KVIK

**LDAK-KVIK** is a powerful and computationally efficient method for mixed-model association analysis in genome-wide association studies (GWAS). It is part of the [LDAK](http://www.dougspeed.com) software, which is written in C. LDAK-KVIK has been published in [Nature Genetics](https://www.nature.com/articles/s41588-025-02286-z).
{: .home-lead}

<p class="home-actions">
<a class="home-btn home-btn--main" href="#quick-start">Quick start</a>
<a class="home-btn" href="/docs/downloads">Download LDAK</a>
<a class="home-btn" href="https://www.nature.com/articles/s41588-025-02286-z" target="_blank" rel="noopener">Publication</a>
</p>

## Why use LDAK-KVIK?

When applied to real traits, LDAK-KVIK has **the highest power** among the mixed-model tools we considered, including BOLT-LMM, REGENIE and fastGWA. This is because LDAK-KVIK allows the heritability contributed by each SNP to depend on its minor allele frequency, so it constructs more accurate polygenic scores in Step 1, and therefore finds more associations in Step 2.

 - **Statistical power**: across 40 quantitative UK Biobank traits, LDAK-KVIK found 16% more independent significant loci than linear regression, compared to 15% for BOLT-LMM and 11% for REGENIE
 - **Scalability**: each of these traits (average sample size 349,000) took less than 10 CPU hours and 5 Gb memory to analyse
 - **Saddlepoint approximation**: avoids false positives when analysing rare diseases or [skewed traits](/docs/assoc/spa#skewed)
 - **Handles structure**: robust to relatedness and population stratification
 - **Gene-based testing**: uses the single-SNP results, adding less than 5% to the run time

The figure below shows results for simulated data matching the size of [Our Future Health](https://ourfuturehealth.org.uk) (755,000 individuals and 659,000 SNPs).

<img class="zoomable" title="LDAK-KVIK vs REGENIE in Our Future Health-scale data" alt="Power, runtime and memory of LDAK-KVIK and REGENIE for 755,000 individuals and 659,000 SNPs" src="/assets/img/ofh_kvik_regenie.jpg" style="display: block; margin: 0 auto; width: 900px; max-width: 100%">

Results from LDAK-KVIK for 62 UK Biobank traits are available on our [summary statistics](/summaries) page, and polygenic scores based on these are available on [GigaPRS](https://www.gigaprs.com/traits.html). To download LDAK, please visit our [downloads](/docs/downloads) page. Stay updated with the latest developments regarding LDAK software by signing up for the [LDAK mailing list](https://dougspeed.com/downloads/).

## Quick start

The following commands download LDAK, simulate a small dataset (10,000 individuals and 50,000 SNPs), then run LDAK-KVIK. In total, they take about one minute.

<div class="os-tabs">
<div class="os-tabs__nav" role="tablist">
<button type="button" class="os-tabs__btn is-active" role="tab" data-os="linux">Linux</button>
<button type="button" class="os-tabs__btn" role="tab" data-os="mac">Mac</button>
</div>
<div class="os-tabs__panel is-active" data-os="linux" data-label="Linux" markdown="1">

```
wget https://github.com/dougspeed/LDAK/raw/main/{{ site.ldak_linux }}
chmod a+x {{ site.ldak_linux }}
./{{ site.ldak_linux }} --make-snps data --num-samples 10000 --num-snps 50000
./{{ site.ldak_linux }} --make-phenos pheno --bfile data --power -0.25 --her 0.5 \
  --num-phenos 1 --num-causals 1000
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno pheno.pheno --covar data.covar
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno pheno.pheno --covar data.covar
```

</div>
<div class="os-tabs__panel" data-os="mac" data-label="Mac" markdown="1">

```
curl -L -o {{ site.ldak_mac }} https://github.com/dougspeed/LDAK/raw/main/{{ site.ldak_mac }}
chmod a+x {{ site.ldak_mac }}
./{{ site.ldak_mac }} --make-snps data --num-samples 10000 --num-snps 50000
./{{ site.ldak_mac }} --make-phenos pheno --bfile data --power -0.25 --her 0.5 \
  --num-phenos 1 --num-causals 1000
./{{ site.ldak_mac }} --kvik-step1 kvik --bfile data --pheno pheno.pheno --covar data.covar
./{{ site.ldak_mac }} --kvik-step2 kvik --bfile data --pheno pheno.pheno --covar data.covar
```

</div>
</div>

Step 1 computes polygenic scores using an elastic net model, then Step 2 performs single-SNP association analysis, using the polygenic scores as offsets. The results are saved in `kvik.step2.assoc` (see [LDAK-KVIK output](/docs/output)).

To compare LDAK-KVIK with classical linear regression, run the following commands, which also print the number of genome-wide significant SNPs from each method. For this dataset, LDAK-KVIK typically finds about twice as many significant SNPs as linear regression (the exact numbers vary, because the data are simulated at random).

<div class="os-tabs">
<div class="os-tabs__panel is-active" data-os="linux" data-label="Linux" markdown="1">

```
./{{ site.ldak_linux }} --linear linear --bfile data --pheno pheno.pheno --covar data.covar
echo "Number of significant SNPs from LDAK-KVIK:"
awk 'NR>1 && $7<5e-8' kvik.step2.assoc | wc -l
echo "Number of significant SNPs from linear regression:"
awk 'NR>1 && $7<5e-8' linear.assoc | wc -l
```

</div>
<div class="os-tabs__panel" data-os="mac" data-label="Mac" markdown="1">

```
./{{ site.ldak_mac }} --linear linear --bfile data --pheno pheno.pheno --covar data.covar
echo "Number of significant SNPs from LDAK-KVIK:"
awk 'NR>1 && $7<5e-8' kvik.step2.assoc | wc -l
echo "Number of significant SNPs from linear regression:"
awk 'NR>1 && $7<5e-8' linear.assoc | wc -l
```

</div>
</div>

To analyse your own data, replace `data`, `pheno.pheno` and `data.covar` with your own files (see [Data format](/docs/input)); if the trait is binary, add `--binary YES` to Step 1. To reduce the run time, add `--max-threads 4` to use four threads (see [Recommendations](/docs/recommendations#parallelisation)). To also perform gene-based association analysis, run [Step 3](/docs/assoc/gene).

## Getting started

LDAK is available for Linux and Mac. On the [Downloads](/docs/downloads) page, we list several options for loading or installing the LDAK software. For an overview of how to analyse your own data, see [Getting started](/docs/); for details of the algorithm, see [Technical details](/docs/technical).

<!-- 
It is also possible to install the Linux-version of LDAK via [conda](http://anaconda.org/genomedk/ldak5) using the following command:
```
conda install genomedk::ldak6
```
-->
## How to cite

{% include cite.md %}

## Questions or issues

If you have questions or run into issues, please [open an issue on GitHub](https://github.com/dougspeed/LDAK/issues).

<script src="{{ '/assets/js/image-zoom.js' | relative_url }}"></script>
