---
title: "StratGWAS: using secondary phenotypes to increase the power of disease GWAS"
short_title: "StratGWAS"
description: "StratGWAS uses secondary phenotypes such as age at onset to construct a more powerful phenotype for disease GWAS, which can then be analysed using LDAK-KVIK."
---

# StratGWAS

**StratGWAS** is an R package that uses secondary phenotypes (for example, age at onset) to construct a more powerful phenotype for disease GWAS. We recommend analysing this phenotype using LDAK-KVIK with the saddlepoint approximation. StratGWAS is described in our [preprint](https://www.medrxiv.org/content/10.64898/2026.03.26.26349370v1), and can be downloaded from [GitHub](https://github.com/JasperHof/StratGWAS).

<a id="running"></a>

## Running StratGWAS with LDAK-KVIK

The following R code divides cases into five subgroups based on age at onset, then constructs the transformed phenotype (all files have columns FID, IID, then values):

```r
library(StratGWAS)
pheno <- read.table("disease.pheno")   # 0 = control, 1 = case
age   <- read.table("age_onset.txt")   # age at diagnosis
strata <- stratify(pheno, strat_cont = age, K = 5)
gencov <- compute_gencov(strata, "data", nr_blocks = 1000, "strat")
trans  <- transform(strata, gencov, "strat")
```

The transformed phenotype is saved in `strat.transformed`, and can be analysed using LDAK-KVIK. Because controls are coded as 0, the transformed phenotype is often skewed, so we recommend using the saddlepoint approximation (see our [example of a skewed trait](/docs/assoc/spa#skewed)):

```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno strat.transformed --covar covfile
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno strat.transformed --covar covfile --spa-test YES
```

<a id="age"></a>

## Example: age at onset

When we applied StratGWAS to 18 diseases in the UK Biobank using age at onset, it assigned higher weights to cases with earlier onset (left panel), and found 18% more independent significant loci than case-control GWAS. This increased to **21%** when we analysed the transformed phenotype using LDAK-KVIK (right panel).

<img class="zoomable" title="StratGWAS applied to age at onset" alt="Left: StratGWAS weights decrease with age-at-onset quintile for 18 UK Biobank diseases. Right: number of independent significant loci compared to case-control GWAS" src="/assets/img/stratgwas_age_onset.jpg" style="display: block; margin: 0 auto; width: 700px; max-width: 100%">

<a id="considerations"></a>

## Considerations

 - **Inflation criterion**: a stratification variable can introduce false positives if it has genetic effects not shared with the disease. We recommend only using transformed phenotypes whose inflation criterion (reported by StratGWAS) is below 0.01
 - **Significant SNPs**: we recommend only considering SNPs associated with the disease if they also reach P < 10<sup>-5</sup> in case-control GWAS (saved in `strat.casecontrol.assoc`)
 - **Subgroup size**: each subgroup should contain at least 1,000 cases

## How to cite

> Hof, J., Ning, C., Quinn, L. & Speed, D. Incorporating phenotype heterogeneity in disease GWAS improves power while maintaining specificity. *medRxiv* (2026). [https://doi.org/10.64898/2026.03.26.26349370](https://doi.org/10.64898/2026.03.26.26349370)

<script src="{{ '/assets/js/image-zoom.js' | relative_url }}"></script>
