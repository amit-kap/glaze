// The HTML a markdown renderer produces for a long chat reply, written out by
// hand so a story can show every element the `typeset` class styles. One
// version per direction; the streaming story and the streaming test read the
// rendered markup, so both stay the one text.

// A placeholder picture as a data URI, so the story needs no network. The
// width and height are set, so the space is reserved before the image paints.
const picture =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="96" viewBox="0 0 320 96"><rect width="320" height="96" fill="#d4d4d8"/><path d="M0 80 90 36l60 30 70-44 100 58v16H0z" fill="#a1a1aa"/></svg>'
  )

export function Sample() {
  return (
    <>
      <h1>Release checklist</h1>
      <p>
        Here is how to ship <strong>Glaze 0.8</strong> without surprises. The
        steps are in order, and a <em>careful</em> read of the notes (the{" "}
        <del>old ones</del> are out of date) saves a rollback. The{" "}
        <a href="https://example.com/releases">release guide at example.com</a>{" "}
        has the long version.
      </p>
      <h2>Before you start</h2>
      <p>
        Run <code>npm run check:tokens</code> and wait for it to pass, then
        press <kbd>⌘</kbd> <kbd>K</kbd> to open the command bar. A very long
        word such as{" "}
        <code>packages/ui/src/components/message-scroller-streaming.tsx</code>{" "}
        wraps only when it has to.
      </p>
      <h3>The steps</h3>
      <ol>
        <li>
          Bump the version in <code>package.json</code>.
        </li>
        <li>
          Merge to <code>main</code> and check three things:
          <ul>
            <li>the checks are green</li>
            <li>
              nobody publishes by hand
              <ul>
                <li>not even for a hotfix</li>
              </ul>
            </li>
          </ul>
        </li>
        <li>Tell the projects that asked for something in this release.</li>
      </ol>
      <h4>To do</h4>
      <ul className="contains-task-list">
        <li className="task-list-item">
          <input type="checkbox" checked disabled readOnly /> Write the
          changelog
        </li>
        <li className="task-list-item">
          <input type="checkbox" disabled readOnly /> Update the docs
        </li>
        <li className="task-list-item">
          <input type="checkbox" disabled readOnly /> Send the Inbox items to
          every project that asked, with the version number and the name of the
          item, so each one can swap its own copy
        </li>
      </ul>
      <h5>Plain to-dos</h5>
      <ul>
        <li>
          <input type="checkbox" checked disabled readOnly /> Tag the release
        </li>
        <li>
          <input type="checkbox" disabled readOnly /> Check the site
        </li>
      </ul>
      <h6>Notes from the last release</h6>
      <ul>
        <li>
          <p>The first item has a paragraph, so the list is loose.</p>
        </li>
        <li>
          <p>The second one does too.</p>
          <p>And this is a second paragraph inside it.</p>
        </li>
      </ul>
      <blockquote>
        <p>
          Ship small, ship often. A release that changes one thing is one you
          can undo.
        </p>
        <blockquote>
          <p>A quote inside a quote reads one step quieter.</p>
        </blockquote>
      </blockquote>
      <p>The config for a theme looks like this:</p>
      <pre>
        <code>{`{
  "name": "folio",
  "radius": "0.5rem",
  "spacing": "0.25rem",
  "typeface": "Geist Variable, a long line that goes on and on to show the block scrolls instead of wrapping"
}`}</code>
      </pre>
      <table>
        <thead>
          <tr>
            <th>Step</th>
            <th>Owner</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Merge to main</td>
            <td>Amit</td>
            <td>2 min</td>
          </tr>
          <tr>
            <td>Wait for the release workflow to publish the package</td>
            <td>CI</td>
            <td>6 min</td>
          </tr>
          <tr>
            <td>Check the site</td>
            <td>Amit</td>
            <td>1 min</td>
          </tr>
        </tbody>
      </table>
      <hr />
      <p>
        <img
          src={picture}
          width={320}
          height={96}
          alt="A placeholder picture of hills"
        />
      </p>
      <dl>
        <dt>Comfortable</dt>
        <dd>The default text size, with room between blocks.</dd>
        <dt>Compact</dt>
        <dd>Caption-size text and tighter space, for a panel or a sidebar.</dd>
      </dl>
      <p>That is the whole list. Ask if any step is unclear.</p>
    </>
  )
}

export function SampleRtl() {
  return (
    <>
      <h1>רשימת בדיקה לפני שחרור</h1>
      <p>
        כך משחררים את <strong>Glaze 0.8</strong> בלי הפתעות. הצעדים לפי הסדר,
        וקריאה <em>קפדנית</em> של ההערות (<del>ההערות הישנות</del> אינן
        מעודכנות) חוסכת החזרת גרסה. את הגרסה הארוכה אפשר למצוא ב
        <a href="https://example.com/releases">מדריך השחרור</a>.
      </p>
      <h2>לפני שמתחילים</h2>
      <p>
        מריצים <code>npm run check:tokens</code> וממתינים שיעבור, ואז לוחצים על{" "}
        <kbd>⌘</kbd> <kbd>K</kbd> כדי לפתוח את שורת הפקודות. שם קובץ ארוך כמו{" "}
        <code>packages/ui/src/components/message-scroller-streaming.tsx</code>{" "}
        נשבר רק כשחייבים.
      </p>
      <h3>הצעדים</h3>
      <ol>
        <li>
          מעלים את הגרסה בקובץ <code>package.json</code>.
        </li>
        <li>
          ממזגים ל-<code>main</code> ובודקים שלושה דברים:
          <ul>
            <li>הבדיקות ירוקות</li>
            <li>
              אף אחד לא מפרסם ביד
              <ul>
                <li>גם לא בתיקון דחוף</li>
              </ul>
            </li>
          </ul>
        </li>
        <li>מודיעים לפרויקטים שביקשו משהו בגרסה הזאת.</li>
      </ol>
      <h4>לביצוע</h4>
      <ul className="contains-task-list">
        <li className="task-list-item">
          <input type="checkbox" checked disabled readOnly /> לכתוב את יומן
          השינויים
        </li>
        <li className="task-list-item">
          <input type="checkbox" disabled readOnly /> לעדכן את התיעוד
        </li>
        <li className="task-list-item">
          <input type="checkbox" disabled readOnly /> לשלוח לכל פרויקט שביקש
          פריט לתיבת הדואר, עם מספר הגרסה ושם הפריט, כדי שכל אחד יחליף את ההעתק
          שלו
        </li>
      </ul>
      <h5>משימות רגילות</h5>
      <ul>
        <li>
          <input type="checkbox" checked disabled readOnly /> לסמן את הגרסה
        </li>
        <li>
          <input type="checkbox" disabled readOnly /> לבדוק את האתר
        </li>
      </ul>
      <h6>הערות מהשחרור הקודם</h6>
      <ul>
        <li>
          <p>בפריט הראשון יש פסקה, ולכן הרשימה רחבה.</p>
        </li>
        <li>
          <p>גם בשני.</p>
          <p>וזו פסקה שנייה בתוכו.</p>
        </li>
      </ul>
      <blockquote>
        <p>משחררים בקטן ומשחררים הרבה. שחרור שמשנה דבר אחד קל לבטל.</p>
        <blockquote>
          <p>ציטוט בתוך ציטוט נקרא בשקט עוד קצת.</p>
        </blockquote>
      </blockquote>
      <p>קובץ ההגדרות של ערכת נושא נראה כך:</p>
      <pre>
        <code>{`{
  "name": "folio",
  "radius": "0.5rem",
  "spacing": "0.25rem",
  "typeface": "Geist Variable, a long line that goes on and on to show the block scrolls instead of wrapping"
}`}</code>
      </pre>
      <table>
        <thead>
          <tr>
            <th>צעד</th>
            <th>אחראי</th>
            <th>זמן</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>למזג ל-main</td>
            <td>עמית</td>
            <td>2 דקות</td>
          </tr>
          <tr>
            <td>להמתין שתהליך השחרור יפרסם את החבילה</td>
            <td>CI</td>
            <td>6 דקות</td>
          </tr>
          <tr>
            <td>לבדוק את האתר</td>
            <td>עמית</td>
            <td>דקה</td>
          </tr>
        </tbody>
      </table>
      <hr />
      <p>
        <img
          src={picture}
          width={320}
          height={96}
          alt="תמונת מקום שמור של גבעות"
        />
      </p>
      <dl>
        <dt>רגיל</dt>
        <dd>גודל הטקסט הרגיל, עם מרווח בין הבלוקים.</dd>
        <dt>דחוס</dt>
        <dd>טקסט קטן ומרווח צפוף, ללוח צד או לסרגל.</dd>
      </dl>
      <p>זו הרשימה כולה. אפשר לשאול אם צעד לא ברור.</p>
    </>
  )
}

// A short reply, the way an assistant answers in a chat.
export function Reply() {
  return (
    <>
      <p>
        You can ship it in three steps. First bump the version in{" "}
        <code>package.json</code>, then merge to <code>main</code>. The release
        workflow does the rest, so <strong>never publish by hand</strong>.
      </p>
      <ol>
        <li>Bump the version and the baseline.</li>
        <li>Merge and wait for the checks.</li>
        <li>
          Check the <a href="https://example.com/releases">release page</a>.
        </li>
      </ol>
      <pre>
        <code>{`npm run check:tokens
npx turbo lint typecheck build`}</code>
      </pre>
      <table>
        <thead>
          <tr>
            <th>Check</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Tokens</td>
            <td>2s</td>
          </tr>
          <tr>
            <td>Build</td>
            <td>41s</td>
          </tr>
        </tbody>
      </table>
      <p>Tell me if a step fails and I will look at the log.</p>
    </>
  )
}
