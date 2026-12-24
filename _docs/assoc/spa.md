---
title: "Saddlepoint approximation for binary and skewed quantitative traits"
short_title: "Saddlepoint approximation"
description: "LDAK-KVIK uses a saddlepoint approximation to avoid false positives when analysing binary traits with few cases, or quantitative traits with skewed distributions."
---

# Saddlepoint approximation

Classical regression can produce false positives when testing rare SNPs, both for binary traits with few cases, and for quantitative traits with skewed distributions. To guard against this, LDAK includes a saddlepoint approximation (SPA), which provides more accurate p-values in both situations.

## Binary traits

When analysing binary traits, we recommend running single-SNP analysis using the SPA. Classical logistic regression may result in inflation of type 1 error when testing phenotypes with case:control imbalance. The SPA implemented in LDAK guards against false positives and can robustly test SNPs for association, even when the case:control ratio is highly imbalanced.

LDAK-KVIK uses the SPA by default when analysing a binary trait (i.e., when `--binary YES` is used in Step 1), so no additional options are required:
```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno phenofile --covar covfile --binary YES
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno phenofile --covar covfile
```
The SPA is also used by default when running classical logistic regression (using `--logistic`). In both cases, the SPA can be turned off by adding `--spa-test NO`.

<a id="skewed"></a>

## Skewed quantitative traits

The SPA is not only useful for binary traits. Many quantitative traits have skewed distributions (for example, many blood biomarkers). When such traits are analysed using classical linear regression, the test statistics of rare SNPs can be inflated, because the association of a rare SNP can be driven by a few individuals with extreme phenotypic values.

To use the SPA when analysing a quantitative trait, add `--spa-test YES` to Step 2:
```
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno phenofile --covar covfile --spa-test YES
```

As an example, we analysed gamma-glutamyltransferase (GGT), a liver enzyme measured in blood, using 5,000 UK Biobank participants and 689,000 SNPs. Half of the participants have GGT below 26 U/L, but 1.6% have values above 150 U/L. Classical linear regression found 18 genome-wide significant SNPs, most of which had MAF below 1%, and the QQ plot shows clear inflation for SNPs with low MAF. When we instead used LDAK-KVIK with the SPA, only four SNPs were genome-wide significant, all located at GGT1 (the gene encoding GGT), and the QQ plot shows no sign of inflation.

<img class="zoomable" title="Analysing a skewed trait" alt="Manhattan and QQ plots for gamma-glutamyltransferase analysed using linear regression and using LDAK-KVIK with a saddlepoint approximation" src="/assets/img/ggt_skewed_spa.jpg" style="display: block; margin: 0 auto; width: 800px; max-width: 100%">

Note that using the SPA removes the need to transform the trait (for example, using a rank-based inverse normal transformation). Effect sizes are then estimated and tested on the original scale, whereas transforming the trait can reduce power when SNPs act on the original scale.

## Which SNPs are tested using the SPA

By default, the SPA is only applied to SNPs with P < 0.05 from the standard test (this threshold can be changed using `--spa-threshold`). The column `SPA_Status` of the [output file](/docs/output#step-2) reports whether the SPA was used for each SNP.

<script src="{{ '/assets/js/image-zoom.js' | relative_url }}"></script>
