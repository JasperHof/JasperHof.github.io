---
layout: page
title: "Getting started with LDAK-KVIK"
short_title: "Getting started"
description: "How to get started with LDAK-KVIK: download LDAK, prepare your data, run the three steps and read the output."
permalink: /docs/
---

# Getting started

LDAK-KVIK is part of the [LDAK](https://www.ldak.org) software, and is run from the command line. To try LDAK-KVIK on simulated data, see the [quick start](/#quick-start). To analyse your own data, we recommend the following four steps:

1. **Download LDAK**. LDAK is available for Linux and Mac; the [Downloads](/docs/downloads) page lists the different ways to obtain it
2. **Prepare your data**. LDAK-KVIK requires genotypes and phenotypes, while it is common to also include covariates. The required formats are described on the [Data format](/docs/input) page
3. **Run LDAK-KVIK**. Step 1 constructs polygenic scores, Step 2 performs single-SNP association analysis, and Step 3 (optional) performs gene-based association analysis. The command lines are explained on the [LDAK-KVIK steps](/docs/assoc/singlesnp) page, while the [Options](/docs/options) page provides a complete list of options
4. **Read the output**. The files produced by each step are described on the [Output](/docs/output) page

Before analysing large datasets (for example, imputed data or many phenotypes), please read our [Recommendations](/docs/recommendations). We also provide a [tutorial](/docs/ukbrap/preparation) for running LDAK-KVIK on the UK Biobank Research Analysis Platform.

The algorithm is summarised in the [Technical details](/docs/technical), and its power, type 1 error and computational demands are evaluated on the [Performance](/docs/performance) page.

If you have any questions regarding LDAK-KVIK or the LDAK software, please create an issue on the [LDAK GitHub page](https://github.com/dougspeed/LDAK/issues).
