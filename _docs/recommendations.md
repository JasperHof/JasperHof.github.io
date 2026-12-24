---
title: "Recommendations for running LDAK-KVIK"
short_title: "Recommendations"
description: "Recommendations for running LDAK-KVIK mixed-model GWAS, including imputed data, binary traits and computational settings."
---

# Recommendations

Below, we list some recommendations for running LDAK-KVIK:


- [Analysing imputed data](#analysing-imputed-data)  
- [Genotype data format](#genotype-data-format)  
- [Parallelisation](#parallelisation)  
- [Analysing multiple phenotypes](#analysing-multiple-phenotypes)  
- [Analysing small sample sizes](#analysing-small-sample-sizes)  

### Analysing imputed data

Step 1 of LDAK-KVIK can be slow when there are very many predictors. Therefore, if your dataset contains over one million predictors, we recommend you only use a subset of these in Step 1, while continuing to use all predictors in Step 2. We found that using 500,000 to 1 million SNPs in Step 1 provides good statistical power while maintaining high computational efficiency, whereas using fewer SNPs noticeably reduces power (so we advise against this).

There are two ways to obtain a suitable subset of SNPs:

**1. Use an existing subset.** You may already have a suitable subset (e.g., a list of directly genotyped SNPs, or those passing stringent quality control). You can then restrict to these SNPs in Step 1 using `--extract`:
```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno phenofile --covar covfile --extract <snpfile> --max-threads 4
```

**2. Thin the predictors.** Otherwise, we recommend running `--thin-common` prior to Step 1. This identifies SNPs with MAF > 0.01, then filters so there are no SNPs within 100kb that have a squared correlation above 0.5. The resulting SNPs (saved in `thin.in`) can then be used in Step 1:
```
./{{ site.ldak_linux }} --thin-common thin --bfile data --max-threads 4
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno phenofile --covar covfile --extract thin.in --max-threads 4
```

In both cases, Step 2 and Step 3 are run as usual, without `--extract`.

#### Data divided by chromosome

Large datasets (e.g., imputed biobank data) are often stored as separate bed/bim/fam files for each chromosome. Note that `--mbfile` can not be used with `--thin-common` (or with most other LDAK commands, except when making data). Instead, run `--thin-common` for each chromosome separately, extract the thinned SNPs for each chromosome, then merge these across chromosomes:
```
for j in {1..22}; do
./{{ site.ldak_linux }} --thin-common thin$j --bfile chr$j --max-threads 4
./{{ site.ldak_linux }} --make-bed subset$j --bfile chr$j --extract thin$j.in
done

for j in {1..22}; do echo subset$j; done > list.txt
./{{ site.ldak_linux }} --make-bed subset --mbfile list.txt
```
The merged (thinned) data can then be used in LDAK-KVIK Step 1, while Step 2 is run using the full per-chromosome data. **Please note** that in Step 2 you must add `--chr`, otherwise LDAK will write the results for all chromosomes to the same output file:
```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile subset --pheno phenofile --covar covfile --max-threads 4

for j in {1..22}; do
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile chr$j --pheno phenofile --covar covfile --chr $j --max-threads 4
done
```
This creates chromosome-specific results with prefix `kvik.step2.chr<j>`. A worked example (using simulated data) is available as Example 5 on [dougspeed.com/ldak-kvik](https://dougspeed.com/ldak-kvik/).

### Genotype data format

Step 1 of LDAK-KVIK requires genotypes in `.bed` format, while Steps 2 and 3 accept both `.bed` format (using `--bfile`) and `.bgen` format (using `--bgen` and `--sample`). However, LDAK processes `.bed` files faster than `.bgen` files due to their simpler genotype coding. To optimise LDAK-KVIK run time, it is therefore beneficial to convert `.bgen` files to `.bed` files prior to GWAS analyses (our [UKB-RAP tutorial](/docs/ukbrap/preparation) provides an example). Although converting `.bgen` files to `.bed` files loses part of the genotype information (hardcoding dosage values), we find that the resulting outcomes are highly similar.

### Parallelisation

By default, LDAK uses one thread. Adding `--max-threads` allows parts of the algorithm to run in parallel, which reduces the run time, although the improvement from using more than four threads is limited. We therefore recommend using four threads, particularly for cloud-based analyses such as the UKB-RAP, where additional threads incur additional costs.

### Analysing multiple phenotypes

LDAK-KVIK can analyse multiple phenotypes simultaneously. The input phenotype file should contain the FIDs and IIDs in the first two columns, followed by their phenotypic values. For example:
```
FID IID Pheno1 Pheno2 Pheno3
1 1 0.25 25 14
2 2 0.42 12 2
3 3 0.32 36 38
...
```

To analyse a single phenotype, specify it using the `--mpheno` flag. For example, `--mpheno 3` indicates that the third phenotype in the phenotype file should be analysed.

It is also possible to analyse all phenotypes simultaneously by adding `--mpheno ALL`. This feature reduces the total computational demands, and is recommended when analysing multiple phenotypes. Example command lines for analysing multiple phenotypes are:

```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno phenofile --covar covfile --mpheno ALL --max-threads 4
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno phenofile --covar covfile --mpheno ALL --max-threads 4
```
The resulting summary statistics will be saved in `kvik.step2.pheno1.assoc`, `kvik.step2.pheno2.assoc`, etc.

Gene-based association analysis can also be performed for all phenotypes simultaneously, by adding `--mpheno ALL` to Step 3:

```
./{{ site.ldak_linux }} --kvik-step3 kvik --bfile data --genefile genefile --mpheno ALL --max-threads 4
```
The results are then saved in `kvik.step3.pheno1.remls.all`, `kvik.step3.pheno2.remls.all`, etc.

### Analysing small sample sizes

Although LDAK-KVIK has primarily been tested on datasets with more than 50,000 individuals, it can also be applied to smaller datasets. Note that the benefit of mixed-model association analysis is likely to be smaller for smaller datasets, because it is harder to construct accurate LOCO PRS in Step 1 and thus there is a lower benefit in statistical power (see [Campos et al.](https://www.nature.com/articles/s41588-023-01500-0)). However, in smaller datasets with high degrees of relatedness, LDAK-KVIK still offers control of type 1 error (which would be inflated using classical regression). When analysing binary traits, it is still useful to apply the saddlepoint approximation to overcome inflation due to case:control imbalance. 

It is also possible to run classical linear regression in LDAK using the command lines:

```
./{{ site.ldak_linux }} --linear linear --bfile data --pheno phenofile --covar covfile --max-threads 4
```

Logistic regression can be run using:

```
./{{ site.ldak_linux }} --logistic logistic --bfile data --pheno phenofile --covar covfile --max-threads 4
```
This performs logistic regression using a [saddlepoint approximation](/docs/assoc/spa) by default.

