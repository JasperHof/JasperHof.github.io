---
title: StratGWAS
description: "StratGWAS increases the power of disease GWAS by weighting cases using clinical information such as age at onset; the transformed phenotype is then analysed with LDAK-KVIK."
---

# StratGWAS

**StratGWAS** is an R package that increases the power of disease GWAS, by using clinical information that distinguishes cases (for example, age at onset, medication use or type of diagnosis). StratGWAS is described in our [preprint](https://www.medrxiv.org/content/10.64898/2026.03.26.26349370v1), and can be downloaded from [GitHub](https://github.com/JasperHof/StratGWAS). We recommend analysing the phenotype constructed by StratGWAS using LDAK-KVIK with the saddlepoint approximation, as explained [below](#running).

## How StratGWAS works

Case-control GWAS treat all cases the same. However, cases can differ substantially in their genetic liability; for example, individuals who develop a disease at a younger age tend to carry a higher genetic burden. StratGWAS uses this information in four steps:

1. It divides cases into subgroups, based on one or more stratification variables, which can be continuous (e.g., quintiles of age at onset) or categorical (e.g., type of diagnosis)
2. It estimates the heritability of each subgroup and the genetic covariances between subgroups, using an approach analogous to [SumHer](https://dougspeed.com/sumher/)
3. It assigns each subgroup a weight, which reflects its average genetic liability (specifically, the weights are given by the leading eigenvector of the genetic covariance matrix)
4. It constructs a transformed phenotype, where each case is assigned the weight of their subgroup, and controls are coded as 0

The transformed phenotype is then tested for association with SNPs, in the same way as a quantitative trait.

<img class="zoomable" title="Overview of StratGWAS" alt="Overview of StratGWAS: cases are divided into subgroups, the genetic covariance between subgroups is estimated, and subgroups are weighted to construct a transformed phenotype" src="/assets/img/stratgwas_overview.jpg" style="display: block; margin: 0 auto; width: 800px; max-width: 100%">

<a id="age"></a>

## Example: age at onset

We applied StratGWAS to 21 common diseases in the UK Biobank (368,000 individuals), using age at onset as stratification variable. For three diseases (hypothyroidism, unspecified diabetes and asthma), the inflation criterion exceeded 0.01, so we excluded these (see [Considerations](#considerations)). For the remaining 18 diseases, StratGWAS assigned higher weights to cases with earlier onset: on average, cases in the earliest-onset quintile received 2.12 times the weight of cases in the latest-onset quintile (left panel below).

Relative to case-control GWAS, StratGWAS found **18% more independent genome-wide significant loci**, which increased to **21%** when we analysed the transformed phenotype using LDAK-KVIK (right panel below). For comparison, ADuLT found 15% more loci, while GenomicSEM found 6% fewer. The additional signal remained specific to the diseases: loci replicated in FinnGen at similar rates, and the genetic correlation with FinnGen summary statistics was the same for StratGWAS as for case-control GWAS (on average 0.83).

<img class="zoomable" title="StratGWAS applied to age at onset" alt="Left: StratGWAS weights decrease with age-at-onset quintile for 18 UK Biobank diseases. Right: number of independent significant loci from StratGWAS, StratGWAS + LDAK-KVIK, ADuLT and GenomicSEM compared to case-control GWAS" src="/assets/img/stratgwas_age_onset.jpg" style="display: block; margin: 0 auto; width: 900px; max-width: 100%">

*Left: StratGWAS weights for each quintile of age at onset (each line corresponds to one disease). Right: number of independent genome-wide significant loci for each disease, compared to case-control GWAS (the dotted line indicates equal numbers).*

<a id="running"></a>

## Running StratGWAS with LDAK-KVIK

StratGWAS requires a binary phenotype, one or more stratification variables, and genotypes in PLINK format (phenotypes, stratification variables and covariates should each be stored with columns FID, IID, then values). Installation instructions are provided on [GitHub](https://github.com/JasperHof/StratGWAS). The following R code divides cases into five subgroups based on age at onset, estimates the genetic covariances, then constructs the transformed phenotype:

```r
library(StratGWAS)

pheno <- read.table("disease.pheno")   # FID, IID, 0 (control) or 1 (case)
age   <- read.table("age_onset.txt")   # FID, IID, age at diagnosis
covar <- read.table("covfile")         # FID, IID, covariates

strata <- stratify(pheno, strat_cont = age, K = 5)
gencov <- compute_gencov(strata, "data", nr_blocks = 1000, "strat", cov = covar)
trans  <- transform(strata, gencov, "strat")
trans$inflation_criteria
```

The transformed phenotype is saved in `strat.transformed`. Because controls are coded as 0, the transformed phenotype is often highly skewed, so we analyse it using LDAK-KVIK with the saddlepoint approximation, which avoids false positives at SNPs with low MAF (see our [example of a skewed trait](/docs/performance#skewed)). Compared to classical linear regression, LDAK-KVIK also has higher power, and accounts for relatedness and population structure.

```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno strat.transformed --covar covfile
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno strat.transformed --covar covfile --spa-test YES
```

The results of the association analysis are saved in `kvik.step2.assoc`. Additionally, `compute_gencov` saves the results of case-control GWAS (`strat.casecontrol.assoc`) and Cochran's Q statistics for each stratification variable (e.g., `strat_continuous_1.cochran`), which can be used to screen for false positives (see below).

<a id="considerations"></a>

## Considerations

 - **Choice of stratification variable**: we recommend variables that plausibly reflect disease severity or genetic liability. If a variable shares no genetic liability with the disease, StratGWAS assigns similar weights to all subgroups, and results are equivalent to case-control GWAS
 - **Inflation criterion**: if the stratification variable has genetic effects not shared with the disease, the transformed phenotype can produce false positives. StratGWAS measures this risk using the inflation criterion, and by default excludes continuous stratification variables with inflation criterion above 0.01. When using multiple or categorical stratification variables, we recommend checking that the global inflation criterion (reported by the function `linear`) is also below 0.01
 - **Screening significant SNPs**: we only consider SNPs significant in StratGWAS to be associated with the disease if they also reach P < 10<sup>-5</sup> in case-control GWAS. SNPs that fail this threshold and show heterogeneous effects across subgroups (based on Cochran's Q) are likely driven by the stratification variable. In our age-at-onset analysis, this was the case for 9 of the 1,219 significant SNPs
 - **Subgroup size**: each subgroup should contain at least 1,000 cases. We recommend using five subgroups (the default) when there are at least 5,000 cases, and otherwise the number of cases divided by 1,000 (rounded down)
 - **Number of SNPs**: we recommend using 500,000 to 1 million common SNPs when estimating the genetic covariances
 - **Genetic correlations between subgroups**: if these are below 0.5, the subgroups may represent distinct disorders, and the transformed phenotype should be interpreted with caution

## How to cite

If you use StratGWAS, please cite:

> Hof, J., Ning, C., Quinn, L. & Speed, D. Incorporating phenotype heterogeneity in disease GWAS improves power while maintaining specificity. *medRxiv* (2026). [https://doi.org/10.64898/2026.03.26.26349370](https://doi.org/10.64898/2026.03.26.26349370)

If you analyse the transformed phenotype using LDAK-KVIK, please also cite:

> Hof, J.P. & Speed, D. LDAK-KVIK performs fast and powerful mixed-model association analysis of quantitative and binary phenotypes. *Nature Genetics* **57**, 2116–2123 (2025). [https://doi.org/10.1038/s41588-025-02286-z](https://doi.org/10.1038/s41588-025-02286-z)

<script src="{{ '/assets/js/image-zoom.js' | relative_url }}"></script>
