# Ten folds, one punch

Fold a strip of paper in half ten times, end to end.

> Assume perfect folds and ignore the paper’s thickness.

Punch a tiny hole through the center of the stack.

Unfold the strip. **How many holes?**

@wait 2

Try just two folds. Punch once. Open one fold at a time.

$$\begin{array}{|c|}\hline \textcolor{#cf562f}{\circ} \\ \hline\end{array} \xrightarrow{\text{open}} \begin{array}{|c:c|}\hline \textcolor{#cf562f}{\circ} & \textcolor{#cf562f}{\circ} \\ \hline\end{array} \xrightarrow{\text{open}} \begin{array}{|c:c:c:c|}\hline \textcolor{#cf562f}{\circ} & \textcolor{#cf562f}{\circ} & \textcolor{#cf562f}{\circ} & \textcolor{#cf562f}{\circ} \\ \hline\end{array}$$

Four holes, one for each of the ==four layers==.

@erase

## Follow the fold

Look at the edge. Swing the *left half* onto the right.

$$\begin{array}{c}\textcolor{#cf562f}{\rule[0.2em]{2.8em}{0.1em}}\,\rule[0.2em]{2.8em}{0.1em}\end{array} \longrightarrow \begin{array}{c}\textcolor{#cf562f}{\rule[0.2em]{2.8em}{0.1em}}\\[-0.8em]\rule[0.2em]{2.8em}{0.1em}\end{array} \qquad \textcolor{#cf562f}{1} + 1 = 2$$

Zoom in. Fold again. Now **both layers** move together.

$$\begin{array}{c}\textcolor{#cf562f}{\rule[0.2em]{2.8em}{0.1em}}\,\rule[0.2em]{2.8em}{0.1em}\\[-0.8em]\textcolor{#cf562f}{\rule[0.2em]{2.8em}{0.1em}}\,\rule[0.2em]{2.8em}{0.1em}\end{array} \longrightarrow \begin{array}{c}\textcolor{#cf562f}{\rule[0.2em]{2.8em}{0.1em}}\\[-0.8em]\textcolor{#cf562f}{\rule[0.2em]{2.8em}{0.1em}}\\[-0.8em]\rule[0.2em]{2.8em}{0.1em}\\[-0.8em]\rule[0.2em]{2.8em}{0.1em}\end{array} \qquad \textcolor{#cf562f}{2} + 2 = 4$$

If the stack has $L$ layers, so does each half.

$\textcolor{#cf562f}{L} + L = 2L$. Half the length, ==twice the layers==.

@erase

## Stop one fold short

Start with one layer. Fold five times.

$$1 \to 2 \to 4 \to 8 \to 16 \to 32$$

Four more doublings bring us to fold nine.

$$32 \to 64 \to 128 \to 256 \to 512$$

How many layers will the last fold **add**?

@wait 2

$$\textcolor{#cf562f}{512} + 512 = 1024$$

Ten doublings give $2^{10}$, or ==1024 layers==.

@erase

## Ten folds, 1024 layers

Punch through the center of the stack. Now open the strip.

Each layer opens into a panel with a hole in the middle.

$${\underbrace{\begin{array}{|c:c:c:c:c|}\hline \textcolor{#cf562f}{\circ} & \textcolor{#cf562f}{\circ} & \cdots & \textcolor{#cf562f}{\circ} & \textcolor{#cf562f}{\circ} \\ \hline\end{array}}_{512\ \text{panels}}}\qquad {\underbrace{\begin{array}{|c:c:c:c:c|}\hline \textcolor{#cf562f}{\circ} & \textcolor{#cf562f}{\circ} & \cdots & \textcolor{#cf562f}{\circ} & \textcolor{#cf562f}{\circ} \\ \hline\end{array}}_{512\ \text{panels}}}$$

One punch, ((1024 holes)).

---

@underline "center of the stack"

What lies at the **center of the strip**?

@wait 2

The ==first crease==, between holes 512 and 513.

@overview
