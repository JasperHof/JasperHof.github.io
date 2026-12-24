---
title: "How to run LDAK-KVIK: the three steps"
short_title: "LDAK-KVIK steps"
description: "How to run LDAK-KVIK: Step 1 constructs polygenic scores using an elastic net, Step 2 performs single-SNP association analysis, and Step 3 performs gene-based analysis."
---

# LDAK-KVIK steps

**LDAK-KVIK** is run in three steps:

1. Construct Leave-One-Chromosome-Out (LOCO) polygenic scores using an elastic net model
2. Perform single-SNP association analysis, using the polygenic scores as offsets
3. Perform gene-based association analysis, using the results from single-SNP analysis (optional)

The steps must be run consecutively, as each step depends on the results of the previous one. The basic command lines are:

```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno phenofile --covar covfile --max-threads 4
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno phenofile --covar covfile --max-threads 4
./{{ site.ldak_linux }} --kvik-step3 kvik --bfile data --genefile genefile --max-threads 4
```

Here, `kvik` is the name of the output files (this must be the same in all steps), `data` is the stem of the genotype files, while `phenofile`, `covfile` and `genefile` contain the phenotypes, covariates and gene annotations (the required formats are described on the [Data format](/docs/input) page).

Below, we explain each step in turn. A complete list of options is provided on the [Options](/docs/options) page, the output files are described on the [Output](/docs/output) page, and the algorithm is summarised in the [Technical details](/docs/technical).

---

## Step 1

```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno phenofile --covar covfile --max-threads 4
```

Step 1 constructs the LOCO polygenic scores, and estimates the scaling factor used to calibrate the test statistics in Step 2. Please note:

 - **Binary traits**: add `--binary YES`. All operations in Step 1 will then be based on weighted linear regression, instead of linear regression
 - **Genotype format**: Step 1 requires genotypes in binary PLINK format (provided using `--bfile`)
 - **Imputed data**: it is not necessary to use all SNPs in Step 1. Instead, we recommend using a subset of SNPs (for example, the directly genotyped SNPs), which substantially reduces run time with minimal impact on statistical performance (see [Recommendations](/docs/recommendations#analysing-imputed-data))
 - **Run time**: by default, LDAK uses one thread; to use more, add `--max-threads` (see [Recommendations](/docs/recommendations#parallelisation))

---

## Step 2

```
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno phenofile --covar covfile --max-threads 4
```

Step 2 tests each SNP for association with the phenotype. Please note:

 - **Matching Step 1**: the name provided to `--kvik-step2` must match that used in Step 1 (here, `kvik`), and you must provide the same phenotypes and covariates
 - **Binary traits**: if `--binary YES` was used in Step 1, it is automatically applied in Step 2, and LDAK-KVIK will use a [saddlepoint approximation](/docs/assoc/spa). To also use the saddlepoint approximation when analysing a quantitative trait, add `--spa-test YES`
 - **Genotype format**: Step 2 accepts genotypes in either binary PLINK format (`--bfile`) or bgen format (`--bgen` and `--sample`)
 - **Imputed data**: Step 2 can use more SNPs than Step 1, and can be run separately for each chromosome (see [Recommendations](/docs/recommendations#analysing-imputed-data))
 - **Filtering**: to restrict to subsets of samples or SNPs, see [Data filtering](/docs/input#filtering)

---

## Step 3

```
./{{ site.ldak_linux }} --kvik-step3 kvik --bfile data --genefile genefile --max-threads 4
```

Step 3 performs gene-based association analysis, by providing the results from Step 2 to LDAK-GBAT. It requires a gene annotation file, which specifies the location of each gene; the [gene-based analysis](/docs/assoc/gene) page explains how to download these.

---

<a id="example"></a>

## Worked example

If you wish to try LDAK-KVIK before applying it to your own data, you can use LDAK to simulate genotypes and phenotypes (see also the [quick start](/#quick-start)).

Genotypes can be generated using the command line:
```
./{{ site.ldak_linux }} --make-snps data --num-samples 10000 --num-snps 50000
```
This generates the files `data.bed`, `data.bim` and `data.fam`, containing SNP data for 10,000 individuals and 50,000 SNPs. The SNPs are evenly distributed across 22 chromosomes, with minor allele frequencies randomly sampled from the [0, 0.5] interval (note that SNPs are generated in linkage equilibrium). The command also generates the toy covariate file `data.covar`.

Next, a quantitative phenotype can be generated using the command line:
```
./{{ site.ldak_linux }} --make-phenos pheno --bfile data --power -0.25 --her 0.5 --num-phenos 1 --num-causals 1000
```
The phenotype (saved in `pheno.pheno`) has SNP heritability 0.5, with 1,000 randomly selected causal SNPs. The power parameter is set to -0.25, so that SNPs with higher MAF tend to explain more phenotypic variance (as observed for human traits). To instead generate a binary phenotype, add the prevalence; for example, adding `--prevalence 0.2` generates a binary phenotype with 20% cases, and liability heritability 0.5.

LDAK-KVIK can then be run using the command lines:
```
./{{ site.ldak_linux }} --kvik-step1 kvik --bfile data --pheno pheno.pheno --covar data.covar --max-threads 4
./{{ site.ldak_linux }} --kvik-step2 kvik --bfile data --pheno pheno.pheno --covar data.covar --max-threads 4
```
When analysing the binary phenotype, remember to add `--binary YES` to Step 1.
