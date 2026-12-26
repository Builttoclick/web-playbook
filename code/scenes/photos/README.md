# Sample photos

The corridor and depth-photo scenes need real construction photos. They are licensed CC BY-SA, so they are not
committed here: run `node photos/fetch.mjs` (from `code/scenes/`, after `npm install`) and the WebP files land in
this folder. Then make the depth map for depth-photo:

```bash
node depth-photo/depth.mjs photos/city-towers-1280.webp photos/city-towers-depth.webp
```

On a client site you use the client's own photos, never these.

| File | Source | Author and licence |
|---|---|---|
| `bricklayer-j1-*.webp` | [Bricklayer J1](https://commons.wikimedia.org/w/index.php?curid=28642305) | Jamain, CC BY-SA 3.0 |
| `bricklayer-j2-*.webp` | [Bricklayer J2](https://commons.wikimedia.org/w/index.php?curid=28922744) | Jamain, CC BY-SA 3.0 |
| `bricklayer-j3-*.webp` | [Bricklayer J3](https://commons.wikimedia.org/w/index.php?curid=28938947) | Jamain, CC BY-SA 3.0 |
| `bricklayer-j4-*.webp` | [Bricklayer J4](https://commons.wikimedia.org/w/index.php?curid=28952335) | Jamain, CC BY-SA 3.0 |
| `rebar-workers-j1-*.webp` | [Rebar workers J1](https://commons.wikimedia.org/w/index.php?curid=31423164) | Jamain, CC BY-SA 3.0 |
| `rebar-worker-j2-*.webp` | [Rebar worker J2](https://commons.wikimedia.org/w/index.php?curid=31437045) | Jamain, CC BY-SA 3.0 |
| `rebar-worker-j1-*.webp` | [Rebar worker J1](https://commons.wikimedia.org/w/index.php?curid=31408509) | Jamain, CC BY-SA 3.0 |
| `formwork-479-*.webp` | [Formwork (479)](https://commons.wikimedia.org/w/index.php?curid=5091918) | Wall-Ties and Forms, Inc., CC BY-SA 3.0 |
| `brazil-formwork-*.webp` | [Brazil Formwork](https://commons.wikimedia.org/w/index.php?curid=15025042) | WTF Formwork, CC BY-SA 3.0 |
| `city-towers-*.webp` | [Efificios en Asunción Paraguay](https://commons.wikimedia.org/w/index.php?curid=9506697) | FF MM, CC BY-SA 4.0 |

The resized and cropped WebP files are derivatives: if you publish them, keep the credit line and the same licence.
