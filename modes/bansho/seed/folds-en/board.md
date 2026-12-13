# Ten folds, one punch

Fold a paper strip in half ten times. Punch one tiny hole through the center of the stack.

Unfold it. **How many holes?**

@wait 2

Assume perfect folds. Ignore thickness and stiffness.

Watch the edge of the strip for two folds.

$$\begin{array}{ccccc}\rule{6em}{0.1em} & \to & \begin{array}{c}\rule{3em}{0.1em}\\[-0.8em]\rule{3em}{0.1em}\end{array} & \to & \begin{array}{c}\rule{1.5em}{0.1em}\\[-0.8em]\rule{1.5em}{0.1em}\\[-0.8em]\rule{1.5em}{0.1em}\\[-0.8em]\rule{1.5em}{0.1em}\end{array} \\ 1 & & 2 & & 4 \end{array}$$

Half the length. ==Twice the layers.==

@wait 2

@erase

## Where do the next four come from?

At the third fold, bend the **whole stack** at its midpoint.

```graph halves
4 layers → Left half → 8 layers
4 layers → Right half → 8 layers
Left half: 4 layers
Right half: 4 layers
```

The left half lands on the right. All four layers come along.

@underline "whole stack"

$$4 + 4 = 8$$

For any stack of $L$ layers, the same fold gives

$$L + L = 2L$$

@wait 2

@erase

## Ten folds, ten factors of two

Start with one layer. Five folds take us here.

$$1 \to 2 \to 4 \to 8 \to 16 \to 32$$

Five more folds multiply the stack by ==32 again==.

$$2^{10} = 2^5 \times 2^5 = 32 \times 32 = 1024$$

---

One punch goes through all **1024 layers**.

@wait 2

Unfold the strip. Each layer opens into a separate panel.


One punch, ((1024 holes)).

@wait 3
