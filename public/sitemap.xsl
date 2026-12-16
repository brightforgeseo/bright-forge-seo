<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:sm="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform" exclude-result-prefixes="sm">
  <xsl:output method="html" encoding="UTF-8"/>
  <xsl:variable name="urls" select="/sm:urlset/sm:url"/>
  <xsl:variable name="posts" select="$urls[contains(sm:loc, '/blog/')]"/>
  <xsl:variable name="work" select="$urls[contains(sm:loc, '/case-studies/')]"/>
  <xsl:variable name="team" select="$urls[contains(sm:loc, '/authors/')]"/>
  <xsl:variable name="dev" select="$urls[contains(sm:loc, '/development/')]"/>
  <xsl:variable name="nested" select="$posts | $work | $team | $dev"/>

  <xsl:template match="/">
    <html lang="en">
      <head>
        <title>XML Sitemap | Bright Forge</title>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <link rel="stylesheet" href="/sitemap.css"/>
      </head>
      <body id="top">
        <header>
          <nav>
            <a href="/"><img width="200" src="/images/header-logo-light.webp" alt="Bright Forge"/></a>
            <a class="search" href="/site-index/">Search site index <span aria-hidden="true">↗</span></a>
          </nav>
          <div class="hero">
            <div>
              <p class="label">Bright Forge &#160; / &#160; <xsl:value-of select="count($urls)"/> URLs</p>
              <h1>XML <span>sitemap.</span></h1>
              <p>Each link opens the public page. Dates show the last recorded content update.</p>
            </div>
            <img src="/images/directory-map.svg" width="640" height="360" alt=""/>
          </div>
        </header>
        <main>
          <xsl:call-template name="section">
            <xsl:with-param name="name">Main pages and services</xsl:with-param>
            <xsl:with-param name="items" select="$urls[count(. | $nested) != count($nested)]"/>
          </xsl:call-template>
          <xsl:call-template name="section">
            <xsl:with-param name="name">Web development</xsl:with-param>
            <xsl:with-param name="items" select="$dev"/>
          </xsl:call-template>
          <xsl:call-template name="section">
            <xsl:with-param name="name">Case studies</xsl:with-param>
            <xsl:with-param name="items" select="$work"/>
          </xsl:call-template>
          <xsl:call-template name="section">
            <xsl:with-param name="name">Articles and topics</xsl:with-param>
            <xsl:with-param name="items" select="$posts"/>
          </xsl:call-template>
          <xsl:call-template name="section">
            <xsl:with-param name="name">Authors</xsl:with-param>
            <xsl:with-param name="items" select="$team"/>
          </xsl:call-template>
        </main>
        <footer><a href="/site-index/">Browse the site index ↗</a><a href="#top">Back to top ↑</a></footer>
      </body>
    </html>
  </xsl:template>

  <xsl:template name="section">
    <xsl:param name="name"/>
    <xsl:param name="items"/>
    <xsl:if test="$items">
      <details open="open">
        <summary>
          <xsl:value-of select="$name"/>
          <span><xsl:value-of select="count($items)"/></span>
        </summary>
        <ul>
          <xsl:for-each select="$items">
            <li>
              <a href="{sm:loc}">
                <span class="domain"><xsl:value-of select="substring-before(sm:loc, '.ph/')"/>.ph</span>
                <xsl:text>/</xsl:text><xsl:value-of select="substring-after(sm:loc, '.ph/')"/>
              </a>
              <xsl:if test="sm:lastmod"><time datetime="{sm:lastmod}"><xsl:value-of select="sm:lastmod"/></time></xsl:if>
            </li>
          </xsl:for-each>
        </ul>
      </details>
    </xsl:if>
  </xsl:template>
</xsl:stylesheet>
