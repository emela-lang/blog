---
title: Emela のブログを Emela で作った話と v0.30 の markup 機能
author: Allianaab2m
date: 2026-12-31
summary: Emela 0.30.0 の実験的機能 markup と Cidery を使って，静的サイト生成からハイライト，デプロイまで Emela で組んだ公式ブログを立ち上げた．
---

年の瀬にもかかわらず，Emela の公式ブログ `blog.emela.dev` を立ち上げた．

これからリリースの案内や言語設計の背景，周辺ツールの話などをここに書いていけたらなと思う．

このブログは既存の静的サイトジェネレータを使わず，Emela で一から作っている．

2026年12月31日にリリースした Emela 0.30.0（コードネーム Alice）で入った実験的機能 `markup` を試しに使ってみようという感じ．

リポジトリは [emela-lang/blog](https://github.com/emela-lang/blog) にある．

<https://github.com/emela-lang/blog>

## このブログの仕組み

リポジトリは大きく分けて `posts/`，`press/`，`site/`，`build/` の4つに分かれている．記事の Markdown を置く `posts/` 以外は，すべて Emela の Pome（パッケージ）になっている．

- `press/`: HTML を組み立てるモジュール，Markdown パーサ，記事の読み込み，プラグインと HTML レンダラをまとめたライブラリ
- `site/`: `posts/` の記事を読み込んで静的サイトを出力するプログラム
- `build/`: [Cidery](https://github.com/emela-lang/cidery) を使って書いたビルド・CI・デプロイのパイプライン

記事は `posts/` の下に YAML の frontmatter を付けた Markdown ファイルを置くだけでよい．

`title`，`author`，`date`，`summary` の4つを必須にしていて，ファイル名や日付の形式，本文中で参照している画像ファイルの存在まで，サイト生成のタイミングで検証する．

Markdown パーサも簡易的だが，Emela で自前実装している．

見出し，段落，リスト，コードブロック，リンク，画像，強調といったブログに必要な最小限の構文だけを扱い，それ以外の記法や生の HTML は書いたままテキストとして出力される．

frontmatter の解析には公式の追加パッケージ [emela-lang/x](https://github.com/emela-lang/x) の `yaml` と `time` を使っている．

<https://github.com/emela-lang/x>

全体の配色は Emela ロゴから採色した自作のカラースキーム [beryl.vim](https://github.com/Allianaab2m/beryl.vim) に合わせた．

<https://github.com/Allianaab2m/beryl.vim>

## v0.30 で入った markup（`.emelx`）

ブログの HTML を組み立てるのに使っているのが，v0.30.0 で実験的機能として入った `markup`．`Pome.toml` に次のように書くと有効になる．

```toml
[experimental]
markup = true
default-arguments = true
```

拡張子が `.emelx` のファイルの中では，JSX よろしく，関数呼び出しの木をタグのような構文で書ける．

実際のブログのページ定義（`site/src/page.emelx`）はこんな感じ．

```emel
fn byline(post: Post) -> Html {
  day = Date.to_string(post.date)
  <p class="byline">
    <time datetime={day}>#{day}</time> <a
      href="https://github.com/#{post.author}"
    >@#{post.author}</a>
  </p>
}
```

`.emelx` のマークアップは，ただの関数呼び出しへの糖衣構文になっている．

```emel
<div class="page">
  <h1>Hello, #{user}</h1>
  <a href="/about">About</a>
</div>
```

これはコンパイル時に次の呼び出しへ展開される．

```emel
div(class: || "page", children: [
  || h1(children: [|| text("Hello, #{user}")]),
  || a(href: || "/about", children: [|| text("About")]),
])
```

タグ名はスコープ内にある通常の `fn`，属性は名前付き引数，テキストは `text(...)`，`<>...</>` は `fragment(...)` になる．

どのモジュールから何を `import` するかによって，同じマークアップ構文で HTML 文字列も，ネイティブ UI も，別な構造データも組み立てられる．

### 型検査とツール連携がそのまま使える

実体がただの関数呼び出しなので，Emela の型検査やエフェクト検査がそのまま働く．

存在しない属性を書けば未知の引数としてコンパイルエラーになるし，必須の属性を渡し忘れてもビルド時に止まる．

`Html` 型は `pub opaque type Html(code: String)` として定義しており，すべてのテキストと属性値を生成時にエスケープする仕組みにしている．

生の HTML を紛れ込ませる経路を型で塞げるのは，テンプレート文字列を直接つなぐ方式にはない安心感がある．

あわせて `emela fmt` や LSP（ホバー，定義ジャンプ，リネーム，属性の補完）も `.emelx` に対応している．

### default-arguments との組み合わせ

v0.30.0 では，トップレベル関数の引数に既定値を書ける `default-arguments` も入った．

`press/src/html.emel` では，`p` や `h1` といった要素を次のように定義している．

```emel
pub fn p(
  class: fn() -> String fails {} uses {} = || "",
  children: List[fn() -> Html fails {} uses {}],
) -> Html {
  element("p", [optional("class", class())], children)
}
```

既定値があるおかげで，`class` が不要なときは `<p>...</p>` と省略できる．

## プラグインとコードのハイライト

Markdown のレンダラには小さなプラグイン機構を足した．`press/src/plugin.emel` に定義している `Plugin` 型はこれだけだ．

```emel
pub type Plugin(style: String, block: fn(Block) -> Option[Html] fails {} uses {})
```

ブロックを受け取って `Option[Html]` を返す関数と，その表示に使う CSS 文字列だけを返す．

`site/src/plugins.emel` のリストに入れたプラグインが先頭から順に試され，最初に `Some(html)` を返したものがそのブロックを描画する．

各プラグインの `style` もビルド時に `style.css` へ自動で書き出される．

最初のプラグインとして，Emela のコードブロックを色付けするシンタックスハイライタ（`press/src/highlight.emelx`）を入れた．

簡単なものなので，わざわざクライアント側で JS のライブラリを動かすのではなく，ビルド時に静的な `<span>` を吐き出す方式にしている．

## Cidery でビルドとデプロイまで Emela に寄せる

このブログでは，サイト生成だけでなく CI やデプロイのパイプラインも Emela で書いている．使っているのは自作のビルドツール [Cidery](https://github.com/emela-lang/cidery) だ．

たとえば `build/src/ci.emel` はこんな感じになっている．

```emel
fn main() {
  with Local() {
    checks(|| {
      ["press", "site", "build"].each(|pome| {
        check("#{pome}: format", || emela_project(pome) |> emela_format_check)
        _ = check("#{pome}: errors", || emela_project(pome) |> emela_check)
      })
      check("press: tests on js", || emela_project("press") |> test_js)
      check("press: tests on native", || emela_project("press") |> test_native)
      check("posts", || emela_project("site") |> emela_js |> pages("posts"))
    })
  }
}
```

3つの Pome のフォーマット検査と型検査，`press` の JS / Native 両ターゲットでのテスト実行，そして実際の記事を使ったサイト生成までをひとつの Emela プログラムとして記述している．

手元でも GitHub Actions でも `emela run build/src/ci.emel` を走らせるだけで同じ検査が回る．

ホスティング先は Cloudflare Workers の静的アセット機能を使っている．

PR を出すと `build/src/preview.emel` が PR ごとのプレビュー環境を立てて URL を出してくれる．

GitHub Actions 側の YAML はセットアップと `emela run` を呼ぶだけの薄いラッパーで済んでいる．

## おわりに

まだ機能はシンプルだが，Emela だけでブログの生成からコードのハイライト，テスト，CI，Cloudflare Workers へのデプロイまで一通り動く状態になった．

v0.30.0 では `markup` や `default-arguments` のほかにも，`dyn handler` や `scoped with` の安定化，`Std.Command` の追加など大きな変更が入っている．

詳しくは[リリースノート](https://github.com/emela-lang/emela/releases)を見てほしい．

自分で使うものを Emela で書いていくと，仕様の粗や標準ライブラリの足りないところがはっきり見えてくる．

そういう気づきも含めて，これからこのブログに書いていこうと思う．
