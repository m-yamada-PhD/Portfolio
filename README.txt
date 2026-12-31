HOW TO USE THIS SITE

Open index.html in a browser to view it. To put it online, upload everything in
this folder to any web host, keeping the folders as they are.

ADD A STUDY POST
1. Copy posts/new-post-template.html and rename it, for example posts/fitts-law.html.
2. In the copy, change data-post="new-post-template.html" to the new file name.
   Then replace the title and text.
3. Open assets/posts.js and add one entry to the list.
The theme page, the search and the previous/next links update themselves.

ADD A PUBLICATION
In publications.html, copy one <li>...</li> block and change the text.

WHERE THINGS ARE
assets/style.css   colours and fonts
assets/site.js     menu and footer for every page
assets/posts.js    list of study posts
assets/labs.js     the three interactive models
assets/art.js      the drawings on cards and page tops (a new post without one gets its series drawing)
assets/shot.js     the free throw on the home page

HELP PEOPLE FIND A NEW PAGE
After adding a post or changing a page title, run:
    python3 tools/update_search.py
It updates sitemap.xml and the hidden details that search engines and link
previews read. The site still works if you skip this.
