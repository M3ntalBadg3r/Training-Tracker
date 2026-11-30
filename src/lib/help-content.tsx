import React from "react";

export interface HelpSection {
  title: string;
  content: React.ReactNode;
}

const helpSections: Record<string, HelpSection> = {
  dashboard: {
    title: "Dashboard",
    content: (
      <>
        <p>
          The Dashboard is the default landing page and provides an at-a-glance
          overview of all training activity.
        </p>

        <h3>Metric Cards</h3>
        <p>
          Five summary cards are displayed at the top. The four &quot;earned&quot;
          cards (Certifications, Accreditations, Instructor-Led Trainings, OLX
          Completed) show the total number of completions of that type as the
          headline figure, with a smaller <strong>&quot;Held by N students&quot;</strong>{" "}
          sub-metric underneath — the number of distinct students who have at
          least one completion of that type. The two lines together give a
          quick read of both depth (records) and breadth (reach).
        </p>
        <table>
          <thead>
            <tr>
              <th>Metric</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Total Students</strong></td>
              <td>Number of students in the system</td>
            </tr>
            <tr>
              <td><strong>Certifications Earned</strong></td>
              <td>Total certification completions across all students, with a sub-metric of distinct students holding any certification</td>
            </tr>
            <tr>
              <td><strong>Accreditations Earned</strong></td>
              <td>Total accreditation completions across all students, with a sub-metric of distinct students holding any accreditation</td>
            </tr>
            <tr>
              <td><strong>Instructor-Led Trainings</strong></td>
              <td>Total ILT completions across all students, with a sub-metric of distinct students who have attended any ILT</td>
            </tr>
            <tr>
              <td><strong>OLX Completed</strong></td>
              <td>
                Total OLX completions across all students, with a sub-metric of
                distinct students who have completed any OLX. An OLX is
                &quot;completed&quot; when the student has completed every
                sub-item linked to that OLX, or when the OLX has no sub-items
                and the student has a completion for it directly. Where a
                sub-item appears under more than one Training Title, taking{" "}
                <em>any</em>{" "}of them counts &mdash; they are the same course
                under different names.
              </td>
            </tr>
          </tbody>
        </table>

        <h3>Update Notifications</h3>
        <p>
          When a newer release of Training Tracker is available, <strong>SuperAdmins</strong>{" "}
          see a blue banner at the top of the Dashboard with a link to the{" "}
          <strong>Updates</strong> page. The banner can be dismissed for the current
          browser session; it returns next session, or sooner if an even newer release
          appears. Admins and Users never see it.
        </p>

        <h3>Night Mode</h3>
        <p>
          Click the <strong>Moon</strong> icon in the sidebar to switch to night
          (dark) mode. Click the <strong>Sun</strong> icon to switch back. Your
          preference is saved and persists across sessions.
        </p>

        <h3>Mobile &amp; Small Screens</h3>
        <p>
          On phones and other narrow screens the sidebar is hidden and replaced by a{" "}
          <strong>&#9776; menu button</strong>{" "}in the top bar &mdash; tap it to slide
          the navigation in over a dimmed backdrop, and tap a link, the &times;, or the
          backdrop to close it. On tablets and desktops the sidebar stays docked. Wide
          tables scroll sideways so nothing is cut off, and pop-up dialogs fit the
          screen and scroll internally when tall.
        </p>

        <h3>Geographic Filter</h3>
        <p>
          Use the cascading <strong>Theatre</strong>{" "}&rarr; <strong>Region</strong>{" "}
          &rarr; <strong>Country</strong> dropdowns in the top-right corner to filter
          all metrics and charts by geography. Leave all three on{" "}
          <em>All&nbsp;&hellip;</em> for a global view, or narrow down: picking a
          theatre limits the region choices, and picking a region limits the country
          choices (changing a higher level resets the ones below it). Previously
          selected scopes are cached for instant switching.
        </p>

        <h3>Active / Inactive Filter</h3>
        <p>
          By default the Dashboard counts only <strong>active</strong>{" "}
          (non-expired) training, so the metric cards and charts reflect
          currently-valid certifications, accreditations, ILTs and OLX. Tick{" "}
          <strong>Include expired (inactive)</strong> next to the geographic
          filter to also count expired completions. The choice is cached
          alongside the geographic scope for instant switching.
        </p>

        <h3>Charts</h3>
        <p>
          Each chart is clickable &mdash; click any chart to navigate to the
          corresponding detailed report in the <strong>Reports</strong> section.
        </p>
        <table>
          <thead>
            <tr>
              <th>Chart</th>
              <th>Type</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>By Product Type</strong></td>
              <td>Bar chart</td>
              <td>
                Breakdown of Certifications, Accreditations, and ILT by product
                type (the admin-managed product type list)
              </td>
            </tr>
            <tr>
              <td><strong>By Function</strong></td>
              <td>Bar chart</td>
              <td>Breakdown by function (Sales, Pre-Sales, Deployments)</td>
            </tr>
            <tr>
              <td><strong>Expiring Soon</strong></td>
              <td>Bar chart</td>
              <td>
                Number of trainings expiring within 1, 3, and 6 months
              </td>
            </tr>
            <tr>
              <td><strong>Achievement Over Time</strong></td>
              <td>Line chart</td>
              <td>Trend of completions over a selectable time range (1/3/6/12 months or custom), with prior-period comparison</td>
            </tr>
          </tbody>
        </table>
      </>
    ),
  },

  students: {
    title: "Students",
    content: (
      <>
        <p>
          View all students in a table with columns: Full Name, Email, Theatre,
          Region, and Country (plus Company under <strong>All companies</strong>).
        </p>
        <p>
          The list is searched, filtered, sorted and paged on the server, so
          search and the column filters always run across{" "}
          <strong>every</strong>{" "}student in scope, not just the page on
          screen. Use the search box to find someone by Full Name or Email
          &mdash; those two columns have no filter dropdown of their own. The
          Theatre, Region, Country and Company dropdowns list the values present
          among your students; the Company filter is not offered when more than
          500 companies are in scope, so pick the company in the header switcher
          instead. Changing the search, a filter or the sort returns you to
          page 1.
        </p>
        <p>
          Click <strong>View</strong>{" "}on any row to open the student&apos;s
          detailed record. Your search, column filters, sort order and page are
          kept in the page URL, so opening a student and pressing <strong>Back</strong>{" "}
          restores the list exactly as you left it.
        </p>
        <p>
          The header shows a <strong>Last imported</strong> date/time for the
          company currently selected in the header switcher (or the most recent
          import system-wide when <strong>All companies</strong> is selected). If
          the selected company has never had a student import, the line is blank.
        </p>
        <p>
          Admins can click <strong>Add Student</strong>{" "}to create a student
          manually without an import. Provide Full Name, Email, Company, and
          pick a Country from the dropdown &mdash; the Theatre and Region are
          auto-derived from the country&apos;s entry in Region Data and shown
          read-only. The dropdown only lists countries that have a theatre
          assigned. To add a new country, ask a SuperAdmin to create it on the{" "}
          <strong>Region Data</strong> page first. The Company field is
          type-to-search: start typing part of the company&apos;s name and pick
          it from the matches.
        </p>
      </>
    ),
  },

  "student-detail": {
    title: "Student Detail",
    content: (
      <>
        <p>The student detail page shows:</p>
        <ul>
          <li>
            <strong>Contact Information</strong>{" "}&mdash; Full Name, Email,
            Theatre, Country, Region, and the student&apos;s <strong>Company</strong>{" "}
            (shown in the sub-line under their name). Click <strong>Edit</strong>{" "}
            to modify Full Name, Email, Country, or Company. Theatre and Region
            are auto-derived from the chosen country (read-only); the Company
            dropdown lists the companies you have access to. If the student&apos;s current
            country has no theatre set in Region Data, it appears in the
            dropdown with a short &quot;&#9888; no theatre&quot; marker (and the
            Theatre box explains it) &mdash; pick a properly-configured country,
            or ask a SuperAdmin to set the theatre in Region Data. A country
            that already has a theatre is never flagged. Changes are previewed
            in a confirmation modal before saving.
          </li>
          <li>
            <strong>Summary Badges</strong>{" "}&mdash; Counts of active
            Certifications, Accreditations, Instructor-Led Trainings, and OLX
            completed, plus an <strong>Expiring in 6 Months</strong>{" "}badge
            counting the student&apos;s active Certifications and Accreditations
            whose expiry falls within the next six months. When any of the
            student&apos;s active achievements are legacy (retired/superseded),
            the relevant card (Certifications, Accreditations, Instructor-Led
            Trainings, or OLX) also shows an orange &quot;N legacy&quot; pill so
            you can see at a glance how many should be renewed or replaced. Note
            that only Certifications and Accreditations can currently be flagged
            legacy.
          </li>
          <li>
            <strong>Achievement Over Time</strong>{" "}&mdash; A chart of the
            student&apos;s completed training per month across their full
            history, so you can see when they earned their qualifications.
          </li>
          <li>
            <strong>Training Records</strong>{" "}&mdash; A table of all trainings
            completed by the student, including Title (with link if available),
            Type, Product, Function, Completed Date, Expiry Date, and Active
            status.
          </li>
        </ul>
        <p>
          Admins can manage training records and the student themselves while
          in edit mode:
        </p>
        <ul>
          <li>
            <strong>Add Training</strong>{" "}&mdash; Pick a training from the
            catalog and a completed date. If the chosen training maps to
            multiple internal training titles, a second selector appears to
            disambiguate. Expiry is automatically set to two years after the
            completed date.
          </li>
          <li>
            <strong>Edit</strong>{" "}on any row &mdash; Adjust the completed date.
            Expiry is recalculated automatically.
          </li>
          <li>
            <strong>Remove</strong>{" "}on any row &mdash; Queues the row for
            deletion when you click Save.
          </li>
          <li>
            <strong>Delete Student</strong>{" "}&mdash; Permanently removes the
            student and every one of their training records. A confirmation
            popup is shown first; this action cannot be undone.
          </li>
        </ul>
        <p>
          Add, Edit, and Remove changes are queued and applied together when
          you click <strong>Save</strong>.
        </p>
      </>
    ),
  },

  training: {
    title: "Training Catalog",
    content: (
      <>
        <p>Browse all available training programs. The table displays:</p>
        <ul>
          <li>Full Title</li>
          <li>
            Training Type (Certification, Accreditation, or Instructor-Led
            Training)
          </li>
          <li>Product Type</li>
          <li>Function</li>
          <li>Link (if available)</li>
          <li>
            Students Taken (count of unique students who completed this
            training)
          </li>
        </ul>
        <p>
          Use the <strong>Theatre</strong>, <strong>Region</strong>, and{" "}
          <strong>Country</strong> dropdowns above the table to filter trainings
          by student location. Tick <strong>Active only</strong> to restrict
          the Students Taken count to students whose training has not expired.
          When filters are active, the Students Taken count reflects only
          students matching the selected filters, and trainings with no
          matching students are hidden.
        </p>
        <p>
          All filters — including the table&apos;s own search box, column
          filters, and sort order — are saved in the page URL, so navigating
          into a training and pressing <strong>Back</strong> restores the
          full view. Use the <strong>Export</strong> button to download the
          currently visible rows (after every filter, search, and sort is
          applied) as CSV, Excel, or PDF. The menu offers two variants:{" "}
          <strong>Catalogue</strong> (one row per training, like the table)
          and <strong>Catalogue with students</strong> (one row per training
          × student — every holder of every visible training).
        </p>
        <p>
          Click <strong>View Students</strong> on any row to see which students
          have completed that training.
        </p>
      </>
    ),
  },

  "training-detail": {
    title: "Training Detail",
    content: (
      <>
        <p>
          View which students have completed this training. The table shows each
          student&apos;s name, email, theatre, country, and whether the training
          is still active.
        </p>
        <p>
          Click <strong>View</strong>{" "}on any row to open that student&apos;s
          detailed record.
        </p>
        <p>
          Use the <strong>Export</strong> button to download the student list as
          CSV, Excel, or PDF.
        </p>
      </>
    ),
  },

  import: {
    title: "Student Data",
    content: (
      <>
        <p>
          Bulk-import student training records from CSV or Excel files, or export
          them. This page used to be called <strong>Import</strong>.
        </p>

        <h3>Export</h3>
        <p>
          Click <strong>Export</strong>{" "}in the page header and choose CSV or Excel to
          download every training record for the company selected in the header
          (or every company you can see, under <strong>All companies</strong>). There
          is one row per completion. The first seven columns &mdash; Full Name,
          Email Address, Company, Country, Theatre, Cert/Training and Completed
          Date &mdash; are the import&apos;s own field names, so the file maps itself
          when you import it again, here or on another system. Full Title, Training
          Type and Expiry Date follow for reference and are ignored by the import.
          Dates are written as <code>yyyy-mm-dd</code>, which reads the same
          whatever the date format setting.
        </p>
        <p>
          Parent OLX completions that the system works out from their sub-items are
          not exported &mdash; the sub-item rows are, and importing them rebuilds
          the parent. Students with no training records are not exported either,
          because the import needs a training and a date on every row. Importing an
          export back into the same system changes nothing: every row is skipped as
          a duplicate.
        </p>
        <p>
          A single import is limited to 32 MB of data (and to its existing row
          limit). A larger file is rejected with a message asking you to split
          it, rather than being partly processed.
        </p>

        <h3>Import Workflow</h3>
        <ol>
          <li>
            <strong>Upload</strong>{" "}&mdash; Drag and drop or click to select a{" "}
            <code>.csv</code>, <code>.xls</code>, or <code>.xlsx</code> file, up to
            25&nbsp;MB. A larger file, or one that is not a spreadsheet, is refused
            with an explanation rather than left to freeze the page while it is
            read. Split a very large import into a few smaller files.
          </li>
          <li>
            <strong>Column Mapping</strong>{" "}&mdash; The system auto-maps columns
            where possible, recognising common header variants (e.g.{" "}
            <code>Email</code>/<code>Email Address</code>/<code>Student Email</code>,{" "}
            <code>Theatre</code>/<code>Theater</code>/<code>Acct Theatre</code>,{" "}
            <code>Country</code>/<code>Billing Country</code>,{" "}
            <code>Completion date</code>/<code>Date Completed</code>, and{" "}
            <code>ILT Name</code>/<code>Cert</code> for the{" "}
            <strong>Cert/Training</strong> field). The alias list is editable by
            SuperAdmins at <strong>System Settings &rarr; Import Aliases</strong>,{" "}
            so new CSV/Excel header variants can be added without a code change
            &mdash; the tab also has CSV/Excel/PDF export and CSV/Excel import
            (two columns: <code>Target Field</code>, <code>Alias</code>) for
            bulk maintenance. Manually adjust any unmatched columns. Required fields are: a name,
            Email Address, Theatre, Country, Cert/Training, and Completed Date.
            For the name, map{" "}
            <strong>either</strong> a single <strong>Full Name</strong> column{" "}
            <strong>or</strong> both <strong>First Name</strong> and{" "}
            <strong>Last Name</strong>{" "}&mdash; split names are merged into one
            record (and an explicit Full Name value wins on any row that has
            both). The name dropdowns and preview columns adapt to your file:
            whichever name style it uses is shown, and the other is hidden.
          </li>
          <li>
            <strong>Processing</strong>{" "}&mdash; The system imports the data,
            creating students and training records as needed.
          </li>
          <li>
            <strong>Summary</strong>{" "}&mdash; A summary shows counts of students
            created/updated, trainings imported/skipped, and an{" "}
            <strong>Issues</strong>{" "}list. Issues includes both hard errors
            (rows skipped) and warnings (rows imported with adjustments) such
            as a row&apos;s theatre being overridden by the value in Region
            Data.
          </li>
        </ol>

        <h3>Date Format Detection</h3>
        <p>
          Dates in the Completed Date column are parsed against the{" "}
          <strong>system default date format</strong>{" "}(set in Admin &gt; System Settings).
          Before any rows are committed, the import inspects the{" "}<strong>text</strong>{" "}
          date cells in that column. Cells that Excel stores as real dates are already
          unambiguous and take no part in this:
        </p>
        <ul>
          <li>
            <strong>Match</strong>{" "}&mdash; every text cell fits the system default. The import runs silently.
          </li>
          <li>
            <strong>Nothing to decide</strong>{" "}&mdash; the column holds no text date
            cells at all, which is the normal case for an Excel file whose dates are real
            date cells. No format has to be chosen, so the summary says nothing about
            date formats.
          </li>
          <li>
            <strong>Ambiguous</strong>{" "}&mdash; every text cell happens to fit both{" "}
            <code>DD/MM/YYYY</code> and <code>MM/DD/YYYY</code>{" "}(e.g. all day numbers
            are 1&ndash;12). The import runs using the system default and adds a single
            line to the summary so you know the file couldn&apos;t be disambiguated. If the
            column mixed text dates with native Excel dates, that line names how many cells
            it is describing.
          </li>
          <li>
            <strong>Mismatch</strong>{" "}&mdash; at least one text cell forces the other
            format (e.g. month=15 in a system set to <code>DD/MM/YYYY</code>). A modal
            appears: <em>&quot;This file looks like MM/DD/YYYY. Use it for this import?&quot;</em>{" "}
            Accept to override for that import only; cancel and either fix the file
            or change the system default.
          </li>
          <li>
            <strong>Internal conflict</strong>{" "}&mdash; different text cells force different
            formats (some <code>13/01/2025</code>, others <code>01/15/2025</code>).
            The import is rejected; clean the file and retry.
          </li>
        </ul>
        <p>
          Rows that fail to parse against the chosen format are reported
          per-row with the expected format shown in the error message, rather
          than silently producing a wrong-date row.
        </p>
        <p>
          <strong>Native Excel dates</strong>{" "}&mdash; in <code>.xlsx</code>/
          <code>.xls</code>{" "}files, cells that Excel stores as real dates (not
          text) are read by their true value and converted automatically, no
          matter how they&apos;re displayed (e.g. <code>m/d/yy</code> or a raw
          serial like <code>46147</code>). They&apos;re unambiguous, so the
          format prompt above only applies to genuine text dates and CSV cells.
        </p>
        <p>
          <strong>Day/month-swapped Excel dates</strong>{" "}&mdash; re-saving an{" "}
          <code>MM/DD</code> file in a <code>DD/MM</code>-locale Excel can
          silently transpose the day and month of its native date cells (a true{" "}
          <code>2026-01-12</code> becomes a stored <code>2026-12-01</code>,
          landing in the future). When a native date cell in the Completed Date
          column decodes to a future date that swapping would fix, the import
          pauses and shows a confirmation modal with sample corrections. Choose{" "}
          <strong>Yes, correct them</strong> to repair the transposed dates, or{" "}
          <strong>Import as-is</strong>{" "}if the dates are genuinely correct. Each
          cell is only swapped when the corrected value isn&apos;t in the future,
          so genuinely-correct recent dates (and any day above 12) are left
          untouched &mdash; mixed files are handled. Text date cells are
          unaffected.
        </p>

        <h3>Theatre handling</h3>
        <p>
          Region Data is the source of truth for a country&apos;s theatre. For
          each row that has a country:
        </p>
        <ul>
          <li>
            <strong>Country in Region Data with a theatre</strong>{" "}&mdash; the
            student&apos;s theatre is set from Region Data. If the imported
            theatre disagrees, the row imports with a warning showing what was
            overridden.
          </li>
          <li>
            <strong>Country in Region Data without a theatre</strong>{" "}&mdash;
            the imported theatre is kept and a warning asks a SuperAdmin to
            populate the theatre in Region Data.
          </li>
          <li>
            <strong>Country not in Region Data</strong>{" "}&mdash; the country is
            auto-created with{" "}<strong>no region</strong>{" "}(and the imported
            theatre, if any). A warning asks a SuperAdmin to verify and fill in
            the missing values. A country with no region shows a blank Region
            wherever it appears, and does not appear as an option in the Region
            filters.
          </li>
        </ul>

        <h3>Data Cleansing (Automatic)</h3>
        <p>
          During import, the following cleansing rules are applied
          automatically:
        </p>
        <ul>
          <li>
            <strong>Email</strong>{" "}&mdash; Converted to lowercase.
          </li>
          <li>
            <strong>Full Name</strong>{" "}&mdash; Leading/trailing spaces are
            removed and each word is capitalised (e.g.{" "}
            <code>jOHN sMITH</code> becomes <code>John Smith</code>).
          </li>
          <li>
            <strong>Empty Full Name</strong>{" "}&mdash; If the Full Name field is
            blank, the system looks at the email address. If the local part
            (before the @) contains two words separated by a full stop (e.g.{" "}
            <code>jane.doe@company.com</code>), it uses those as the name (
            <code>Jane Doe</code>). Otherwise, the full email address is used as
            the name.
          </li>
        </ul>
      </>
    ),
  },

  reports: {
    title: "Reports",
    content: (
      <>
        <p>
          The Reports section contains thirteen report pages, each accessible from
          the sidebar or the Reports landing page. Dashboard chart cards link
          directly to the relevant report. Every report exports as CSV, Excel,
          or PDF, and a PDF export can include the report&rsquo;s metric cards
          and charts as well as its data.
        </p>

        <h3>Common Features</h3>
        <ul>
          <li><strong>KPI strip</strong> — four headline metrics at the top of every report.</li>
          <li><strong>Charts above the table</strong> — bars/areas/leaderboards summarising the filtered data.</li>
          <li><strong>Drill-down</strong>{" "}— click a chart segment to filter the table in place; a small &quot;Clear filter&quot; link appears when active.</li>
          <li><strong>Theatre / Region / Country filters</strong>{" "}&mdash; a cascading scope selector narrows the whole report to a chosen geography. Choosing a theatre limits the region list to that theatre, and choosing a region limits the country list; changing a higher level resets the ones below it. Leave them on &quot;All&quot; to see everything.</li>
          <li><strong>Group by</strong>{" "}&mdash; toggle theatre / region / country grouping. The hierarchy rolls up: country → region → theatre, with a fallback to theatre when region is missing or &quot;unknown&quot;.</li>
          <li><strong>Sortable columns</strong>{" "}— click any column header to sort the table; click again to reverse the direction (an ▲/▼ arrow marks the active column). Tables default to Full Name A–Z (or the report&rsquo;s natural primary column). When grouping is on, rows sort within each group.</li>
          <li><strong>Date-range picker</strong> — limit results to a date window (where applicable). Includes presets for Last 30/90 days, Last 12 months, YTD, and All time.</li>
          <li><strong>Paginated tables</strong> — the detail-heavy reports (By Product Type, By Function, Expiring Soon, Achievement Over Time, Trained But Not Certified, Legacy Replacement Gap, Currently Expired, Learner Achievement Scorecard) are computed on the server and page through their rows one page at a time — use the <strong>Show N records</strong> selector and the numbered page buttons beneath the table. Charts, KPI cards and exports always cover the full filtered set, not just the visible page.</li>
          <li><strong>Back restores your view</strong>{" "}— your filters, search, grouping, sort, page number and page size are kept in the page address, so clicking into a record and pressing your browser&rsquo;s Back button returns you to the report exactly as you left it. This also applies to the Students and Training lists. The address can also be bookmarked or shared to reopen the same filtered view.</li>
          <li><strong>Include charts &amp; metrics in PDF</strong> — the Export menu carries an <strong>Include charts &amp; metrics in PDF</strong>{" "}tickbox (on by default; your choice is remembered on this device). With it ticked a PDF export opens with the report&rsquo;s KPI metric cards, then its charts, then the data table. The charts keep the layout they have on the page: two charts side by side on screen print side by side and in the same proportions, and a chart spanning the page keeps the full width — so if a narrow browser window has stacked the charts, the PDF stacks them too. The metric cards are drawn as text rather than photographed, so the numbers stay sharp at any zoom. It applies to PDF only: CSV is plain text and cannot hold a picture, and the Excel writer cannot embed one, so those two exports are unaffected. Everything captured reflects whatever filters, grouping and dates are in force when you export, and a panel currently showing no data is simply left out.</li>
          <li><strong>Dark mode</strong> — chart axes, gridlines, and tooltips adapt automatically. Charts in an exported PDF are always drawn on a light background so a report looks the same however it was exported; in dark mode you will see the charts flick to light for a moment while the file is prepared.</li>
        </ul>

        <h3>By Product Type</h3>
        <p>Stacked bar of Certification/Accreditation/ILT per product, plus an active-vs-expired donut. Tick <strong>Count people, not records (active holders)</strong> to switch the chart and KPI cards from raw record counts to the number of distinct people who currently hold an active certification/training — so a learner holding several certifications in one product type counts once per type instead of inflating the totals.</p>

        <h3>By Function</h3>
        <p>Stacked bar of Certification/Accreditation/ILT per function (Sales, Pre-Sales, Deployments), plus an active-vs-expired donut. Tick <strong>Count people, not records (active holders)</strong>{" "}to switch the chart and KPI cards from raw record counts to the number of distinct active holders, so multiple certifications held by the same person don&rsquo;t skew the figures.</p>

        <h3>Country Coverage by Function</h3>
        <p>Every country in the chosen theatre (or region), with the certifications and accreditations held there split by function, how many people hold them, the headcount and the coverage %. See the report&rsquo;s own help for the details.</p>

        <h3>Expiring Soon</h3>
        <p>Horizon bar showing records expiring within 1/3/6/12 months, plus a theatre × month stacked bar showing where the cliff falls.</p>

        <h3>Currently Expired</h3>
        <p>Every certification &amp; training whose latest completion has <em>already</em>{" "}lapsed (the inverse of Expiring Soon). Records are bucketed by how long ago they expired (≤1 month, 1–3, 3–6, 6–12, &gt; 12 months) with a stacked bar by training type and an &ldquo;Expired by Theatre&rdquo; chart. The <strong>Lapsed</strong> dropdown narrows the report to a recent window — <strong>Lapsed Any Time</strong> (the default) or lapsed within the last <strong>3 / 6 / 12 months</strong>{" "}— scoping the charts, KPI cards, subtotals, table and exports together; its edges line up with the chart bands, so at 3 months the &ldquo;1–3 months&rdquo; band is the last populated one and the bands sum to the total. Choosing a window that excludes a band you had clicked clears that band filter instead of showing an empty report. Click a band to filter the table; group by theatre/region/country, search, and export to CSV/Excel/PDF. Retired (legacy) certifications are shown by default — tick <strong>Exclude retired (legacy) certifications</strong> to hide them. The detail table is <strong>paginated</strong> — use the page controls beneath it to page through results; charts, KPI cards and exports always cover the full filtered set. Also available as a scheduled export.</p>

        <h3>Achievement Over Time</h3>
        <p>Area chart of completions with a dashed prior-period comparison line, beside a top-10 bar chart of trainings by completion count (coloured by product type). Pick a preset time range (12, 6, 3, or 1 month) or a custom date range; the chart automatically buckets by day, week, or month based on the window. Click a point to filter the table to that bucket. Type/theatre/function/region/product filters update the chart as well as the table.</p>

        <h3>Trained But Not Certified</h3>
        <p>Gap funnel by product (ILT completed → ILT still active) plus the top theatres/regions/countries with gaps. When a training can lead to more than one certification, the options are treated as alternatives (OR): a student is only flagged if they hold none of them, and the &ldquo;Certification Not Obtained&rdquo; column lists every option joined with &ldquo;or&rdquo;.</p>

        <h3>Legacy Replacement Gap</h3>
        <p>Learners who hold a <strong>legacy</strong>{" "}Certification/Accreditation but haven&rsquo;t taken its <strong>replacement</strong>{" "}(configured in Admin &gt; Training Data). Multiple replacements are alternatives — holding any one clears the learner. The expiry-horizon chart and the Already Expired / ≤ 1 / 3 / 6 / 12-month window filter key on the learner&rsquo;s legacy training expiry, so you can chase the most urgent migrations first. Two toggles tailor the view: <strong>Include legacy with no replacement</strong> (show holders of a retired certification with no successor) and <strong>Replacement must be active</strong> (when off, a previously-held but now-expired replacement also counts as satisfied).</p>

        <h3>Theatre / Region / Country Comparison</h3>
        <p>
          Compare geographies side by side. A single toggle switches the whole
          report between Theatre, Region, and Country. The matrix table shows,
          per geography: headcount (student population), counts of
          Certifications / Accreditations / ILTs / OLX, total trainings,
          trainings per student, and the number of active trainings expiring in
          the next 3 and 6 months. Every column is sortable and a totals row
          summarises all geographies. The chart panel above the table compares
          geographies by training type, function, or product (grouped bars), or
          plots completions over time (one line per geography). The time-range
          preset (3 / 6 / 12 months, all time, or a custom date range) and the Function / Product /
          Type filters narrow both the table and the chart. Counts respect the
          selected time range; the expiring columns always look forward from
          today.
        </p>

        <h3>Training Catalogue Health</h3>
        <p>
          Per-training metrics (total completions, last-12-month completions,
          active students, expiring within 90 days, uptake %). Highlights
          zero-uptake titles and mass-expiry-risk titles.
        </p>

        <h3>Program Compliance Trend</h3>
        <p>
          Monthly snapshots over the last 12 months for each configured program.
          A line chart per specialisation shows how compliance % moves over
          time. Filter by program. The same union-of-primary-and-alternatives
          logic used by the live dashboards is applied at each historical
          snapshot.
        </p>

        <h3>Renewal Forecast</h3>
        <p>
          Projects upcoming renewals vs lapses for the next 6 and 12 months.
          Renewal rate is derived from history per training (≥5 expiries),
          falling back to per product, then global. A renewal counts when a
          follow-up record lands within ±90 days of the previous expiry.
        </p>
      </>
    ),
  },

  "reports-by-product-type": {
    title: "By Product Type",
    content: (
      <>
        <p>
          Every training record broken down by the product type its training
          belongs to. Use it to see where completions are concentrated and which
          products have thin coverage.
        </p>
        <ul>
          <li><strong>Count people, not records</strong> — by default the chart and metric cards count <em>records</em>, so a learner holding three certifications in one product counts three times. Tick this and they count once per product: the figures become distinct active holders.</li>
          <li>The toggle deliberately does <strong>not</strong> change the table, the exports, or the active-vs-expired donut. Those stay record-based, so the table still lists every completion behind the number.</li>
          <li><strong>Grouping</strong> — group the table by theatre, region or country to get per-group subtotals.</li>
        </ul>
        <p>
          Filters apply to the whole page, not just the table: the metric cards
          and both charts redraw with them.
        </p>
      </>
    ),
  },
  "reports-by-function": {
    title: "By Function",
    content: (
      <>
        <p>
          The same view as <strong>By Product Type</strong>, keyed on the job
          function a training serves — Sales, Pre-Sales or Deployments — rather
          than on the product.
        </p>
        <ul>
          <li><strong>Count people, not records</strong> — counts distinct active holders instead of raw completions, so someone with several certifications in one function counts once. The table, exports and the active-vs-expired donut stay record-based.</li>
          <li>Click a bar to filter the table to that function; a <strong>Clear function filter</strong> link appears beside the chart title.</li>
        </ul>
      </>
    ),
  },
  "reports-expiring-soon": {
    title: "Expiring Soon",
    content: (
      <>
        <p>
          Records approaching their expiry date, so you can plan renewals before
          anything lapses. The inverse of <strong>Currently Expired</strong>.
        </p>
        <ul>
          <li><strong>Window</strong> — how far ahead to look: 1, 3, 6 or 12 months.</li>
          <li><strong>Horizon bands</strong> — the stacked bar splits the window into how soon each record lapses, so the most urgent band is visible at a glance.</li>
          <li><strong>Heatmap</strong> — expiries by theatre against month, for spotting a region facing a cluster in one month.</li>
        </ul>
      </>
    ),
  },
  "reports-expired": {
    title: "Currently Expired",
    content: (
      <>
        <p>
          Every record whose latest completion has already lapsed — the inverse
          of <strong>Expiring Soon</strong>. A learner appears here only if they
          have no newer completion of the same training.
        </p>
        <ul>
          <li><strong>Lapse age</strong> — records are bucketed by how long ago they expired: up to 1 month, 1&ndash;3, 3&ndash;6, 6&ndash;12, and over 12 months.</li>
          <li><strong>Lapsed</strong> — narrows the report to recent lapses. Its edges line up exactly with the chart bands, so at 3 months the 1&ndash;3 band is the last populated one and the bands still sum to the total.</li>
          <li><strong>Exclude retired (legacy) certifications</strong> — hides records for trainings marked legacy, which are expected to lapse because they have been superseded. See <strong>Legacy Replacement Gap</strong> for those.</li>
        </ul>
      </>
    ),
  },
  "reports-last-12-months": {
    title: "Achievement Over Time",
    content: (
      <>
        <p>
          Completions over a chosen period, compared against the period
          immediately before it, so you can see whether achievement is rising or
          falling rather than just how much of it there is.
        </p>
        <ul>
          <li><strong>Time range</strong> — a preset, or a custom date range. The chart picks day, week or month buckets to suit the span.</li>
          <li><strong>This vs prior period</strong> — the metric cards show the percentage change against the preceding period of equal length.</li>
          <li><strong>Top 10 Trainings</strong> — the most-completed titles in the range, coloured by product type.</li>
        </ul>
      </>
    ),
  },
  "reports-legacy-gap": {
    title: "Legacy Replacement Gap",
    content: (
      <>
        <p>
          Learners holding a <strong>legacy</strong> certification or
          accreditation — one marked retired or superseded in the catalogue —
          without the replacement that supersedes it. This is the report that
          tells you who needs to re-qualify before their old credential lapses.
        </p>
        <ul>
          <li><strong>Include legacy with no replacement</strong> — some legacy trainings are retired outright with nothing named to replace them. Off by default, since there is no action to take on them.</li>
          <li><strong>Replacement must be active</strong> — on, a replacement only counts while it is unexpired. Off, any completion ever counts, which answers &ldquo;have they sat it at all?&rdquo; rather than &ldquo;are they covered today?&rdquo;.</li>
          <li><strong>Expiry buckets</strong> — keyed on the <em>legacy</em> training&rsquo;s expiry, so the ordering reflects how soon each learner loses their existing credential.</li>
        </ul>
      </>
    ),
  },
  "reports-trained-not-certified": {
    title: "Trained But Not Certified",
    content: (
      <>
        <p>
          Learners who completed a training that leads to a certification but
          never earned the certification itself. These are usually the cheapest
          people to certify, because the preparation is already done.
        </p>
        <ul>
          <li>A gap is counted when someone holds the instructor-led training or OLX, and does not hold any certification that training leads to. OLX parents are treated the same as instructor-led trainings.</li>
          <li>Trainings are matched by their <strong>Full Title</strong>, not by the individual Training Titles underneath it. So holding <em>any</em>{" "}version of a certification clears the gap, and a training counts even if only one of its mapped Training Titles has its &ldquo;leads to&rdquo;{" "}filled in. Each learner appears once per training, however many versions of it they have completed.</li>
          <li><strong>Active status</strong> — whether the training they took is itself still unexpired. An expired training is a weaker lead, since they may need to re-sit it first.</li>
          <li>The product funnel shows where the largest gaps sit, so you can prioritise by product rather than by individual.</li>
        </ul>
        <p>
          <strong>Compliance Planning</strong> ranks these same people against
          your actual program requirements, if you want the gaps that matter
          most rather than all of them.
        </p>
      </>
    ),
  },
  "reports-comparison": {
    title: "Theatre / Region / Country Comparison",
    content: (
      <>
        <p>
          Geographies side by side in one matrix, for answering &ldquo;how does
          this region compare with that one?&rdquo; without opening a report per
          geography.
        </p>
        <ul>
          <li><strong>Compare by</strong> — whether each row is a theatre, a region or a country.</li>
          <li><strong>Columns</strong> — headcount, completions by training type, how many expire in the next 3 and 6 months, and trainings per student. The last one is the fair comparison: a large geography will lead on raw totals regardless.</li>
          <li><strong>Chart</strong> — either a breakdown of the current metric across geographies, or the same metric over time.</li>
        </ul>
        <p>
          The table has one row per geography and no pagination, so every
          compared bucket stays on screen together.
        </p>
      </>
    ),
  },
  "reports-learner-scorecard": {
    title: "Learner Achievement Scorecard",
    content: (
      <>
        <p>
          A learner-centric view — one row per person summarising what each
          learner has achieved, what&apos;s due for renewal, and where the gaps
          are. Useful both for recognising top achievers and for spotting
          under-trained learners.
        </p>
        <ul>
          <li><strong>Certifications / Accreditations / ILTs / OLX</strong> — counts per learner. Active completions only by default; tick <strong>Include expired in counts</strong> to count expired ones too.</li>
          <li><strong>Total</strong> — sum of the four count columns; also drives the Top Achievers leaderboard.</li>
          <li><strong>Expiring Soon</strong> — active Certifications/Accreditations whose expiry falls within the selected window (1/3/6 months); always looks forward from today.</li>
          <li><strong>Expired</strong>{" "}— the learner&apos;s expired achievements.</li>
          <li><strong>Gaps</strong> — certifications the learner has trained for but not earned (same logic as Trained But Not Certified). Each certification counts once, even when the learner holds more than one training that leads to it.</li>
          <li><strong>Last Achievement</strong>{" "}— most recent completion date across all of the learner&apos;s records.</li>
          <li>The whole roster is included, so learners with no completions appear with all-zero counts. OLX sub-items are excluded (the parent OLX counts once it&apos;s complete).</li>
          <li>Filter by theatre/region/country and search by name or email; every column is sortable and the table exports to CSV/Excel/PDF.</li>
          <li>The detail table is <strong>paginated</strong> — use the controls beneath it to page through learners and change the page size; the KPI cards, leaderboard and exports always cover the full filtered set.</li>
        </ul>
      </>
    ),
  },

  "reports-catalogue-health": {
    title: "Training Catalogue Health",
    content: (
      <>
        <p>
          Per-training catalogue metrics that help you spot dead and at-risk
          training titles.
        </p>
        <ul>
          <li><strong>Zero Completions</strong> — titles in the catalogue that have never been completed by anyone.</li>
          <li><strong>Stale</strong> — titles with completions historically but none in the last 12 months.</li>
          <li><strong>Mass-Expiry Risk</strong> — titles with the highest count of active records expiring in the next 90 days.</li>
          <li><strong>Uptake %</strong> — distinct active students / total students globally.</li>
        </ul>
      </>
    ),
  },

  "reports-program-compliance-trend": {
    title: "Program Compliance Trend",
    content: (
      <>
        <p>
          Tracks monthly compliance over the last 12 months — plus a 12-month
          forecast — for the partner programs configured in{" "}
          <strong>Admin &gt; Program Data</strong>.
        </p>
        <ul>
          <li>For each month-end, the report re-runs the same OR-logic union of primary + alternative trainings used by the live program dashboards, counting only trainings that were <strong>completed by that month and still valid</strong> (not yet expired). This makes each point a true snapshot of that moment — historical lines reflect how compliance actually built up over time.</li>
          <li><strong>Solid lines</strong> are history; <strong>dashed lines</strong>{" "}(after the &quot;Forecast →&quot; marker) project the next 12 months. The forecast assumes <strong>no new completions</strong>{" "}and simply shows compliance decaying as today&apos;s active certifications reach their expiry date — an &quot;if nothing changes&quot; view that surfaces upcoming renewal gaps.</li>
          <li>The <strong>Forecast 12-mo Δ</strong> KPI shows the projected change (in percentage points) from now to 12 months out — a negative value flags certifications due to lapse.</li>
          <li>Narrow the view with the <strong>Theatre / Region / Country</strong>{" "}filters (the &quot;Showing&quot; caption states the active scope); the report is also scoped to the company selected in the header. The program dropdown lists every program found in Program Data except those with Target countries requirements.</li>
          <li>This report is also available over the <strong>public API</strong>{" "}at <code>/api/public/v1/reports/program-compliance-trend</code>, for a partner portal or BI tool holding an API key.</li>
          <li>The trend does not distinguish requirement levels: it counts every requirement of a program as distinct holders pooled across the chosen geography. A Region or Country Set requirement counted <em>in each country</em>{" "}is therefore shown pooled here, not country by country &mdash; use the program dashboard for the per-country view.</li>
          <li><strong>Target countries requirements are not included.</strong>{" "}They count each partner&apos;s own target countries inside a theatre, with a per-partner minimum &mdash; which a single pooled trend cannot reproduce &mdash; so they are left out rather than shown with misleading figures. The program&apos;s other requirements are still charted. A note above the chart names the programs affected (and any with nothing else to show); use the program&apos;s own By Theatre view (with its <strong>Compliance as of</strong>{" "}projection) for those requirements.</li>
        </ul>
      </>
    ),
  },

  "reports-country-coverage": {
    title: "Country Coverage by Function",
    content: (
      <>
        <p>
          One row per country, for answering &ldquo;where in this theatre are we
          thin?&rdquo;. Pick a theatre with the scope filter (a region or a single
          country narrows it further); leave it on All theatres to see every
          country grouped by theatre, with a subtotal for each.
        </p>
        <ul>
          <li><strong>Every country is listed</strong>{" "}— the list comes from Region Data, so a country configured in the theatre with no students, or with nobody certified, still appears with zeros. Countries with a headcount of zero are greyed out.</li>
          <li><strong>Held</strong>{" "}— how many certifications and/or accreditations people in the country hold, split by the training&rsquo;s function (Sales, Pre-Sales, Deployments). Someone who re-sat the same certification counts it once.</li>
          <li><strong>People holding</strong>{" "}— distinct people holding at least one, per function and in total. A person with a Sales certification and a Pre-Sales accreditation counts once under each function but only once under <strong>Any</strong>, so the function columns can add up to more than Any.</li>
          <li><strong>Coverage</strong>{" "}— people holding at least one ÷ the country&rsquo;s headcount. Shown as &ldquo;—&rdquo; for a country with no students.</li>
          <li><strong>Counting</strong>{" "}— count certifications and accreditations together (the default), or either one on its own. The column headings follow your choice.</li>
          <li><strong>Include expired (inactive)</strong>{" "}— off by default, so only certifications and accreditations that have not yet expired count. Tick it to count expired ones too.</li>
          <li>Every column is sortable (rows sort within each theatre), and the table exports to CSV, Excel or PDF with the theatre subtotals and grand total included.</li>
          <li><strong>Click any figure</strong>{" "}to see what is behind it — on a country&rsquo;s row, a theatre subtotal or the grand total. <strong>Headcount</strong>{" "}lists every student; a <strong>People holding</strong>{" "}figure lists each person once, with what they hold; a <strong>Held</strong>{" "}figure lists each certification or accreditation with its completion and expiry dates. The list uses the same filters as the report, so it is always as long as the figure you clicked. Click a name to open that student&rsquo;s record, and use the link at the top to return to the report as you left it. Each list is sortable, paged and exports to CSV, Excel or PDF. Figures of zero and the Coverage column are not clickable.</li>
        </ul>
      </>
    ),
  },
  "reports-renewal-forecast": {
    title: "Renewal Forecast",
    content: (
      <>
        <p>
          Forecasts how many of the trainings expiring in the next 12 months
          will be renewed vs lapsed, based on historical renewal behaviour.
        </p>
        <ul>
          <li>A <strong>renewal</strong>{" "}is any later re-completion of the same training by the same student (at least 30 days after the previous one, so duplicate rows aren&apos;t double-counted). An expired record with no later re-completion is a <strong>lapse</strong>.</li>
          <li><strong>Renewal rate</strong> is computed per training when ≥5 historical expiries exist; otherwise it falls back to per-product, then to a global rate.</li>
          <li>The at-risk leaderboard ranks trainings by projected lapses over the 12-month horizon.</li>
          <li>Use the <strong>Theatre / Region / Country</strong> filters to scope the whole report — the metric boxes, the monthly chart, and the at-risk table all update together. The filters cascade (picking a theatre narrows the regions, and so on).</li>
          <li>This report is also available over the <strong>public API</strong>{" "}at <code>/api/public/v1/reports/renewal-forecast</code>, for a partner portal or BI tool holding an API key.</li>
        </ul>
      </>
    ),
  },

  offerings: {
    title: "Offerings",
    content: (
      <>
        <p>
          <strong>Offerings</strong>{" "}track a partner&apos;s ability to deliver a
          joint product offering. Each offering bundles one or more{" "}
          <strong>specialisations</strong>, and each specialisation lists the
          supporting trainings (Certifications, Accreditations, ILTs, OLXs) — with
          alternatives and a minimum required count — needed to deliver it.
        </p>
        <p>
          Offerings are <strong>company-scoped</strong>: each offering belongs to
          one company, so only users (and API keys) with access to that company
          can see or manage it. Offering names are unique <strong>per company</strong>,
          so two companies can each have an offering with the same name.
        </p>
        <p>
          The <strong>Offerings</strong>{" "}list in the left navigation follows the
          company you pick in the header switcher, so you only see that
          company&apos;s offerings. Under <strong>All companies</strong> every
          offering you can see is listed, each labelled with its company name in
          brackets — <em>Offering 1 (Company A)</em>.
          The list refreshes as soon as an offering is added, renamed, deleted or
          imported — and creating or importing for another company switches the
          header to that company, so you land on what you just changed.
        </p>
        <p>
          The <strong>Offerings</strong> index lists one card per offering — the
          same cards as <strong>Admin &gt; Offerings</strong> — with its
          description and how many specialisations and supporting-training
          requirements it holds, plus a company badge under{" "}
          <strong>All companies</strong>.
        </p>
        <ul>
          <li>Pick a <strong>Country</strong> or <strong>Region</strong> to see capability. Nothing is shown until you make a selection.</li>
          <li><strong>Onshore</strong>{" "}counts the distinct people who hold each training in the selected country (or the region&apos;s countries). A <strong>Met / Not met</strong> badge compares the Onshore count against the minimum required.</li>
          <li><strong>Nearshore</strong>{" "}counts the rest of that country/region&apos;s <strong>theatre</strong>, with the onshore countries removed — the wider in-theatre capability available to support delivery.</li>
          <li><strong>Offshore</strong> counts everyone <strong>worldwide</strong>{" "}who holds the training, with the onshore countries removed (so it includes the nearshore people plus every other theatre). Nearshore and Offshore are informational and don&apos;t change the Met status.</li>
          <li>Figures are scoped to the offering&apos;s company. Use <strong>Export</strong> for the current view, and click <strong>View</strong> on any count to list the people behind it.</li>
          <li>Your selection — the country or region, which map is showing and which requirement it is drawing — is kept in the page address, so opening someone&apos;s record and pressing <strong>Back</strong>{" "}returns you to the same view, and a particular view can be bookmarked or shared as a link. A link naming a requirement the offering no longer has falls back to the first one rather than showing an empty map.</li>
        </ul>
        <h3>The map</h3>
        <p>
          Above the specialisation tables the page draws a world map, so you can
          see how far away your delivery capability is at a glance. The tables are
          always shown underneath it — the map is an addition, never an
          alternative to them. A <strong>Show</strong>{" "}dropdown on the card
          picks between two views of the same data:{" "}
          <strong>Delivery geography</strong>{" "}(the three geographies, shown by
          default) and <strong>Where the people are</strong>{" "}(how many people
          hold one training, country by country).
        </p>
        <p>
          The three geographies <strong>overlap</strong>: Offshore is everyone
          worldwide minus Onshore, so it already includes everyone Nearshore. A
          country cannot be given two colours, so the map shades three
          non-overlapping groups instead — <strong>Onshore</strong>,{" "}
          <strong>Nearshore = Offshore in theatre</strong> and{" "}
          <strong>Rest of world = Offshore elsewhere</strong>. Take the last two
          together and you have the Offshore figure from the table. Countries your
          Region Data does not list are shaded as <strong>No data</strong>.
        </p>
        <p>
          The map shows <strong>where your people are, not whether a requirement
          is met</strong>. A requirement is met by the onshore countries{" "}
          <em>collectively</em>, so people spread across several countries can
          satisfy one that no single country meets on its own — which is why
          nothing on the map is red or green. A country&apos;s shade is a distance,
          never a verdict.
        </p>
        <h3>Where the people are</h3>
        <p>
          The second view shades countries by how many people hold{" "}
          <em>one particular</em>{" "}training — choose it from the{" "}
          <strong>Requirement</strong>{" "}dropdown beside the switch. It is one
          requirement rather than the whole offering so that the picture adds up
          to something you can check: total the countries in the Onshore list and
          you have that row&apos;s <strong>Onshore</strong>{" "}figure, and the
          same for Nearshore and Offshore. Each band only adds up over{" "}
          <em>its own</em>{" "}countries — the whole map is not any of the three,
          because Offshore already contains Nearshore.
        </p>
        <p>
          Two shades mean very different things and are deliberately kept apart.
          The <strong>palest</strong>{" "}step of the scale is a real{" "}
          <strong>zero</strong>: that country was counted and nobody there holds
          the training. <strong>Grey</strong>{" "}is{" "}
          <strong>no figure at all</strong>: that country sits outside this
          offering&apos;s geography, so it was never counted. The scale is a
          single colour rather than red-to-green for the same reason as the other
          map — a requirement is met collectively, so a per-country pass or fail
          would be false.
        </p>
        <p>
          A country in scope with no <strong>ISO Code</strong> in Region Data
          cannot be drawn. Those are never quietly left out: they are counted in an
          amber notice under the map with a list you can expand. Setting the
          missing codes on <strong>Admin &gt; Region Data</strong> is what
          completes the picture.
        </p>
        <p>
          Tick <strong>Include charts &amp; metrics in PDF</strong> in the{" "}
          <strong>Export</strong> menu to carry whichever map is on screen, legend
          and all, into the PDF.
        </p>
        <p className="text-sm text-gray-500">
          Offerings are configured under <strong>Admin &gt; Offerings</strong>{" "}by a
          company&apos;s Admins or a SuperAdmin (create, edit, import/export — each
          scoped to a company). That page&apos;s header shows a{" "}
          <strong>Last imported</strong> date/time for the selected company (or the
          most recent import system-wide under <strong>All companies</strong>);
          blank when the selected company has never had an offerings import. They
          are included in both full and config backups.
        </p>
      </>
    ),
  },

  admin: {
    title: "Admin",
    content: (
      <>
        <p>
          The Admin page provides links to administrative sub-pages.
        </p>
        <ul>
          <li>
            <strong>Region Data</strong>{" "}&mdash; Manage the mapping between
            countries and regions.
          </li>
          <li>
            <strong>Country Sets</strong>{" "}&mdash; Group a company&apos;s
            countries into custom sets that partner programs can report against.
            Each company has its own sets, managed by its Admins.
          </li>
          <li>
            <strong>Partner Specific Program Settings</strong>{" "}&mdash; Each partner&apos;s own
            terms for a program: for the By Country Set view and the By Theatre
            view, a minimum number of countries and the Country Set to use.
            Managed by each company&apos;s Admins.
          </li>
          <li>
            <strong>Training Data</strong>{" "}&mdash; Manage training program
            definitions.
          </li>
          <li>
            <strong>Backup &amp; Restore</strong>{" "}&mdash; Create and restore
            full system backups.
          </li>
          <li>
            <strong>User Management</strong>{" "}&mdash; Manage user accounts,
            roles, and multi-factor authentication.
          </li>
          <li>
            <strong>Data Clean-Up</strong>{" "}&mdash; Scan and fix data quality
            issues, and manage the Wipe All Data function.
          </li>
        </ul>
      </>
    ),
  },

  "data-cleanup": {
    title: "Data Clean-Up",
    content: (
      <>
        <p>
          Scan your data for quality issues and apply bulk fixes. Additional
          clean-up categories will be added over time.
        </p>

        <h3>Student Data</h3>
        <p>
          Click <strong>Scan for Issues</strong> to check all student records.
          The scanner detects the following issues in the Full Name field:
        </p>
        <table>
          <thead>
            <tr>
              <th>Issue</th>
              <th>Description</th>
              <th>Fix Applied</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Spaces</strong></td>
              <td>Leading, trailing, or repeated internal whitespace</td>
              <td>Trimmed and collapsed</td>
            </tr>
            <tr>
              <td><strong>Email as Name</strong></td>
              <td>Full name is an email address</td>
              <td>Derived from email local part (e.g. jane.doe@co.com &rarr; Jane Doe)</td>
            </tr>
            <tr>
              <td><strong>Question Marks</strong></td>
              <td>Full name contains only question marks and whitespace (e.g. <code>?</code>, <code>? ??</code>, <code>??? ??</code>)</td>
              <td>Derived from email local part (e.g. jane.doe@co.com &rarr; Jane Doe)</td>
            </tr>
            <tr>
              <td><strong>Duplicate Name</strong></td>
              <td>Full name repeats the same word (e.g. <code>Jane Jane</code>)</td>
              <td>Duplicates removed. A fuller name is taken from the email only when it names the same person &mdash; otherwise the single remaining word is kept (<code>Jane Jane</code>{" "}&rarr; <code>Jane</code>)</td>
            </tr>
            <tr>
              <td><strong>Numbers</strong></td>
              <td>Digits in the name</td>
              <td>Removed</td>
            </tr>
            <tr>
              <td><strong>Special Characters</strong></td>
              <td>Characters other than letters, spaces, hyphens and apostrophes (periods are flagged too, and become word separators)</td>
              <td>Removed. Accented and non-Latin letters are left alone, and a typographic apostrophe is converted rather than deleted (<code>O&rsquo;Brien</code>{" "}&rarr; <code>O&apos;Brien</code>)</td>
            </tr>
          </tbody>
        </table>
        <p>
          Every suggested fix is itself clean &mdash; applying one can never leave
          a name that the next scan flags again. Names derived from an email
          address have digits and plus-addressing tags stripped
          (<code>jane11.jane@co.com</code>{" "}&rarr; <code>Jane</code>, not{" "}
          <code>Jane11 Jane</code>), and initials are never mistaken for
          duplicates (<code>J R R Smith</code> is left alone). Casing is corrected
          only when a name is entirely upper- or lower-case, so{" "}
          <code>McDonald</code> and <code>van der Berg</code> survive a scan
          intact.
        </p>
        <p>
          Results are shown in a table with the issues highlighted inline. The{" "}
          <strong>Suggested Fix</strong>{" "}for each row is shown in an editable
          field, so you can override the suggested name before applying it. Where
          no safe automatic fix exists the field is left blank with a prompt to
          enter one, and the row cannot be selected until you do. By default no
          rows are selected after a scan &mdash; tick the rows you want to fix
          (or use the issue filter chips to bulk-select), then click{" "}
          <strong>Fix Selected</strong>.
        </p>

        <h3>Future Completion Dates</h3>
        <p>
          Click <strong>Scan for Issues</strong> to list every training record
          whose <strong>Completed Date</strong>{" "}is later than today. These rows
          are usually data-entry mistakes &mdash; a course cannot be completed
          in the future. They also inflate dashboard counts and push expiry
          dates out by two years from the wrong starting point.
        </p>
        <p>
          Each row&apos;s completed date is shown as an editable date input
          (highlighted in amber while it is still in the future). Pick the
          correct date and click <strong>Save</strong>{" "}on that row to commit
          the change. There is no automated fix &mdash; every correction is
          made manually, one row at a time. Saving recomputes the expiry as
          completed + 2 years.
        </p>

        <h3>Catalogue Integrity</h3>
        <p>
          Click <strong>Scan for Issues</strong> to check the training catalogue
          and the OLX completions derived from it. The scan only reads &mdash;
          nothing changes until you pick one of the actions it offers.
        </p>
        <p>
          <strong>OLX completions out of step.</strong>{" "}An OLX parent counts as
          completed once a learner holds every sub-item, counted by Full Title, so
          taking any one spelling of a sub-item is enough. Parent records are
          written when something touches them &mdash; an import, or an edit to the
          learner or the OLX &mdash; which means a learner who qualified at some
          earlier point can still be waiting for theirs. The scan lists those, and
          also lists the reverse: parent records that the sub-items no longer
          support.{" "}
          <strong>Reconcile OLX completions</strong>{" "}applies the rule in both
          directions at once, so read the second table before using it. The{" "}
          <strong>Held</strong>{" "}column is what to judge by: a learner holding
          some sub-items but not all is missing a genuine one, whereas a learner
          holding <em>none</em>{" "}of them probably had the parent loaded directly
          with no module detail behind it &mdash; in which case that record is the
          only evidence of it, and clearing it can only be undone by importing the
          module detail.
        </p>
        <p>
          <strong>Training titles disagreeing on &ldquo;leads to&rdquo;.</strong>{" "}
          Where one training arrived under several names, each name stores its own
          answer to what it leads to. Reports already read every name together, so
          your numbers are unaffected &mdash; this is only about what is stored.{" "}
          <strong>Level them up</strong>{" "}writes the combined answer to every
          name, so none of them can lose a certification it already had.
        </p>
        <p>
          <strong>References to trainings that no longer exist.</strong>{" "}A
          &ldquo;leads to&rdquo; or &ldquo;replaced by&rdquo; entry pointing at a
          training that has since been renamed or deleted. It shows as a raw
          internal name and matches nobody. These are fixed by hand &mdash; open
          the training and pick the target again.
        </p>

        <h3>Wipe All Data</h3>
        <p>
          The <strong>Danger Zone</strong> at the bottom of this page offers two
          destructive actions. <strong>Both cannot be undone.</strong>
        </p>
        <ul>
          <li>
            <strong>Wipe All Data (Keep Accounts)</strong> — Permanently deletes
            all students, training records, training data, product types, region
            data, country sets, programs, companies, and scheduled exports, but keeps your user
            accounts so you stay signed in. Type <code>WIPE</code> to confirm.
          </li>
          <li>
            <strong>Factory Reset (Wipe Everything)</strong> — Deletes
            everything, including all user accounts, and returns the system to
            its brand-new state — you are taken to the first-run setup wizard to
            create a new admin. Type <code>RESET</code> to confirm.
          </li>
        </ul>
      </>
    ),
  },

  "region-data": {
    title: "Region Data",
    content: (
      <>
        <p>
          Manage the mapping between countries, regions, and theatres. This is
          the source of truth for a country&apos;s theatre &mdash; it drives the
          country dropdown on the student add/edit forms and validates theatres
          during student imports.
        </p>

        <h3>Features</h3>
        <ul>
          <li>
            <strong>View</strong>{" "}&mdash; Table of all countries with their
            assigned region and theatre. Countries with no theatre are flagged
            so you can fix them.
          </li>
          <li>
            <strong>Search / Filter</strong>{" "}&mdash; Filter by country name,
            region, or theatre. The Theatre column has a special
            &quot;(missing)&quot; filter to find rows that still need a theatre.
          </li>
          <li>
            <strong>ISO Code</strong>{" "}&mdash; Each country can carry its
            two-letter ISO 3166-1 code ({"\u201C"}GB{"\u201D"}, {"\u201C"}US
            {"\u201D"}, {"\u201C"}DE{"\u201D"}). This is the key that lets the
            app match your country names to a map, or to any other system that
            identifies countries by code &mdash; matching on the name alone fails
            quietly, so {"\u201C"}UK{"\u201D"} and {"\u201C"}United Kingdom
            {"\u201D"} would not line up. Leaving it blank is fine and means{" "}
            <em>unmapped</em>; the page shows how many countries still have no
            code. Codes do <strong>not</strong>{" "}have to be unique &mdash; if
            you list sub-national geographies separately they can share a code,
            and anything using them adds those rows together.
          </li>
          <li>
            <strong>Suggest ISO codes</strong>{" "}&mdash; Matches the countries
            that have no code against the official list and shows you what it
            found, including the name it matched against. Nothing is saved until
            you tick the rows you accept, and nothing is ticked for you. Treat
            the suggestions as proposals to check rather than answers: a wrong
            code is worse than a blank one, because a blank one is visibly
            blank. Countries it cannot match confidently are listed separately
            so you can set them by hand.
          </li>
          <li>
            <strong>Region</strong>{" "}&mdash; Leaving the region blank is fine
            and means the country has no region defined. A blank region shows as
            an empty cell everywhere it appears (student records, reports,
            exports) and is not offered as a choice in the Region filters, so
            nothing invents a region name for it.
          </li>
          <li>
            <strong>Add</strong>{" "}&mdash; Add a new country with its region
            (optional) and theatre (optional). A country without a theatre cannot
            be selected for new students &mdash; set the theatre before assigning
            students.
          </li>
          <li>
            <strong>Edit</strong>{" "}&mdash; Click <strong>Edit</strong> on any row
            to modify the country, region, or theatre inline, then{" "}
            <strong>Save</strong> or <strong>Cancel</strong>. Renaming a country
            carries everything attached to it along &mdash; its students and its
            membership of any Country Set follow the new name.
          </li>
          <li>
            <strong>Delete</strong>{" "}&mdash; Remove a country/region mapping,
            after a confirmation. Deleting a country also removes it from every
            Country Set it belongs to, which changes partner-program results for
            those sets. A country that still has students assigned cannot be
            deleted; the page says so rather than failing silently.
          </li>
          <li>
            <strong>Import</strong>{" "}&mdash; Upload a CSV or Excel file with{" "}
            <code>Country</code>, <code>Region</code>, and (optionally){" "}
            <code>Theatre</code> columns. The system auto-maps columns and shows
            a preview before importing. Existing rows are updated when the
            imported value differs. A blank <code>Region</code> cell is accepted
            and clears the region, so a file exported from this page can always
            be re-imported.
          </li>
          <li>
            <strong>Export</strong>{" "}&mdash; Download all region data (including
            theatre) as CSV, Excel, or PDF.
          </li>
        </ul>
      </>
    ),
  },

  "training-data": {
    title: "Training Data",
    content: (
      <>
        <p>Manage the definitions of all training programs in the system.</p>

        <h3>Columns</h3>
        <table>
          <thead>
            <tr>
              <th>Column</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Training Title</strong></td>
              <td>Short identifier used internally and during import matching</td>
            </tr>
            <tr>
              <td><strong>Full Title</strong></td>
              <td>Display name shown to users</td>
            </tr>
            <tr>
              <td><strong>Type</strong></td>
              <td>
                Certification, Accreditation, Instructor-Led Training, OLX, or
                OLX Sub-Item. An <strong>OLX</strong> can be a single training
                or a parent that bundles multiple <strong>OLX Sub-Items</strong>
                {" "}&mdash; the parent is only counted as completed once a
                student has finished every sub-item. Sub-items are counted by{" "}
                <strong>Full Title</strong>, so where one appears under several
                Training Titles, completing any one of them is enough.
              </td>
            </tr>
            <tr>
              <td><strong>Product</strong></td>
              <td>One of the configured product types (managed in Admin &rsaquo; Product Types)</td>
            </tr>
            <tr>
              <td><strong>Function</strong></td>
              <td>Sales, Pre-Sales, or Deployments</td>
            </tr>
            <tr>
              <td><strong>Link</strong></td>
              <td>
                Optional web address for the training resources. Must start with{" "}
                <strong>http://</strong> or <strong>https://</strong>{" "}&mdash;
                anything else is refused when you save, and an import reports the
                rows it could not accept and brings the rest in.
              </td>
            </tr>
            <tr>
              <td><strong>Certification</strong></td>
              <td>
                The Certification(s) an ILT or OLX parent <strong>leads to</strong>{" "}
                &mdash; the recommended preparation before sitting the exam that
                earns the certification (the training does not itself grant it). Set it{" "}
                <strong>once for the Full Title</strong>{" "}on its detail page:
                you pick the certification by its Full Title, and it is applied to
                every Training Title mapped to the training. Shown without opening
                each row as a <strong>&ldquo;&rarr; Leads to: &hellip;&rdquo;</strong>{" "}
                subline under the Full Title in the list.
              </td>
            </tr>
            <tr>
              <td><strong>Parent Training Title</strong></td>
              <td>
                Optional. On import, populating this column marks the row as
                an OLX Sub-Item that belongs to the named parent OLX. Use a
                comma-separated list to assign the sub-item to multiple
                parents.
              </td>
            </tr>
          </tbody>
        </table>

        <p>
          The list shows <strong>one row per Full Title</strong>{" "}&mdash; the
          first-class &ldquo;record&rdquo;. Because several Training Titles can
          map to the same Full Title, the page groups them so you can manage the
          training as a single thing. A Full Title that contains an{" "}
          <strong>OLX</strong>{" "}parent shows an expand arrow and a sub-item count;
          expand it to reveal the parent&rsquo;s <strong>OLX Sub-Items</strong>{" "}
          nested underneath &mdash; one row per Full Title, the same as the main
          list, with a count of how many Training Titles each one covers.
        </p>

        <p>
          While you are browsing, those sub-items aren&rsquo;t listed as separate
          top-level rows. As soon as you <strong>search</strong>, or set the{" "}
          <strong>Type</strong>{" "}filter to <strong>OLX Sub-Item</strong>, any
          matching sub-items appear as rows of their own &mdash; each showing a{" "}
          <strong>Sub-item of</strong>{" "}line naming its parent OLX &mdash; so you
          can open and edit one directly, without first detaching it from its
          parent.
        </p>

        <h3>Features</h3>
        <ul>
          <li>
            <strong>Add Training</strong>{" "}&mdash; Click{" "}
            <strong>Add Training</strong> to open a modal form for creating a
            new training entry.
          </li>
          <li>
            <strong>Edit (open the Full Title)</strong>{" "}&mdash; Click{" "}
            <strong>Edit</strong> on any row (or click the row) to open the{" "}
            <strong>Full Title detail page</strong>, which lists every Training
            Title mapped to that Full Title and offers group-wide bulk actions.
          </li>
          <li>
            <strong>Search / Filter</strong>{" "}&mdash; Search by training title or
            full title; filter by Type, Product, or Function. Searching, or
            filtering Type to <strong>OLX Sub-Item</strong>, also brings matching{" "}
            <strong>OLX Sub-Items</strong>{" "}up as top-level rows so you can find
            and edit them. A{" "}
            <strong>Show legacy only</strong> toggle scopes the list to retired
            Certifications/Accreditations, and <strong>Show ignored only</strong>{" "}to entries
            marked as not needed. Your search, filters, legacy toggle, and sort are
            remembered when you open a training and click <strong>Back</strong>{" "}
            (they&rsquo;re kept in the page URL, so the view is bookmarkable too).
          </li>
          <li>
            <strong>Import</strong>{" "}&mdash; Upload a CSV or Excel file. Columns
            can be mapped to all fields including Certification and{" "}
            <strong>Parent Training Title</strong>{" "}(which marks a row as an OLX
            sub-item belonging to one or more parent OLX trainings &mdash;
            comma-separated when shared between parents). The system supports
            common aliases for type values (e.g. <code>ILT</code>,{" "}
            <code>cert</code>, <code>pre-sales</code>, <code>olx</code>).
          </li>
          <li>
            <strong>Export</strong>{" "}&mdash; Download all training data as CSV,
            Excel, or PDF (one row per Training Title, so it round-trips with
            import).
          </li>
          <li>
            <strong>Moving the catalogue between systems</strong>{" "}&mdash; An
            entry still in the <strong>&ldquo;needs attention&rdquo;</strong>{" "}
            list is exported with its Type, Product and Function left blank,
            because it has not been classified yet. On import, a row whose Type
            (or Parent Training Title), Product and Function cells are all filled
            in completes a matching entry that is still awaiting review, so it
            leaves the &ldquo;needs attention&rdquo; list. A blank cell means
            &ldquo;not set&rdquo;: it never overwrites a value the receiving
            system already has, and a brand-new entry arriving with a blank cell
            is placed in &ldquo;needs attention&rdquo; rather than being given a
            guessed classification. The default values offered for unmapped
            fields apply only to columns the file does not have at all, and never
            mark an entry as reviewed. The import results say how many entries
            the file took out of &ldquo;needs attention&rdquo; (they are counted
            within <strong>Updated</strong>).
          </li>
        </ul>

        <h3>Full Title Detail Page</h3>
        <p>
          Opening a Full Title takes you to a dedicated page for that training.
          It is laid out around one idea: several Training Titles usually mean{" "}
          <em>one</em>{" "}training &mdash; they are the different names it has
          been imported under &mdash; so the training&rsquo;s properties are set
          once, not once per name.
        </p>
        <ul>
          <li>
            <strong>Full Title actions</strong>{" "}&mdash; Rename the Full Title
            (applies to every Training Title under it), or{" "}
            <strong>Merge</strong>{" "}it into another one. Renaming onto a name
            that already exists is refused, because that used to combine the two
            silently with no way back; merging is the deliberate version and
            tells you what it will do first.
          </li>
          <li>
            <strong>One card per training</strong>{" "}&mdash; Product, Function,
            Link, <strong>Leads to Certification(s)</strong>{" "}and{" "}
            <strong>OLX sub-items</strong>{" "}are all set here, once, and applied
            to every Training Title. If the Full Title covers more than one type
            &mdash; a Certification and the Instructor-Led Training that prepares
            for it, say &mdash; you get one card each, because those are counted
            as two separate trainings. Where the underlying Training Titles
            currently disagree on a field, the card says so before you save over
            them.
          </li>
          <li>
            <strong>Legacy</strong>{" "}&mdash; Marks{" "}
            <strong>all</strong>{" "}Certification/Accreditation Training Titles
            under the Full Title as retired in one click (other types are
            unaffected). Pick the replacement as a{" "}
            <strong>Full Title</strong>{" "}and it is expanded to the underlying
            replacements automatically.
          </li>
          <li>
            <strong>Training titles</strong>{" "}&mdash; The list of names this
            training has been imported under. Each one can be{" "}
            <strong>renamed</strong>, <strong>moved</strong>{" "}to a different
            Full Title, deleted, or re-typed &mdash; changing its type moves it
            to that type&rsquo;s card. Moving one does not touch any completion
            records; what changes is which training they are counted under, so
            the page tells you how many program and offering requirements point
            at these names before you do it.
          </li>
          <li>
            <strong>Reporting and removal</strong>{" "}&mdash; Ignore the Full
            Title (leaving it out of reporting while keeping its completions), or
            delete it outright. Deleting a single Training Title now asks for
            confirmation too, because it removes that name&rsquo;s completion
            records with it.
          </li>
        </ul>

        <h3>Newly-discovered trainings (import)</h3>
        <p>
          When a student import references a training title that doesn&rsquo;t
          exist yet, it is auto-created and highlighted in an amber{" "}
          <strong>&ldquo;needs attention&rdquo;</strong>{" "}section at the top of
          the page. The import only knows the training&rsquo;s name, so its{" "}
          <strong>Type</strong>, <strong>Product</strong> and{" "}
          <strong>Function</strong> show as <em>Not set</em>{" "}until you choose
          them &mdash; nothing is guessed on your behalf.
        </p>
        <p>
          Until an entry is classified it is <strong>left out of all
          reporting</strong>{" "}&mdash; the dashboard, every report, scheduled
          exports and the public API. Its completions are real, but filing them
          under a Type, Product and Function nobody chose would inflate
          certification counts and skew the by-product and by-function
          breakdowns, so they are held back rather than counted wrongly. The
          entry appears everywhere as soon as you complete it, and SuperAdmins
          see a notice on the dashboard while any are outstanding.
        </p>
        <p>
          The <strong>Excluded</strong>{" "}column shows how many learners have
          completed the training and are being held out of reporting until it is
          reviewed &mdash; what leaving the entry alone is costing. If an entry
          simply isn&rsquo;t needed, click <strong>Ignore</strong>{" "}instead:
          it leaves this list, is left out of all reporting, and is marked with
          a grey <strong>Ignored</strong>{" "}badge in the main list. Open that
          entry&rsquo;s Full Title page to <strong>Restore</strong>{" "}it, or to
          ignore a whole Full Title at once. Completions are kept
          either way &mdash; nothing is deleted.
        </p>
        <p>
          Click <strong>Edit</strong>{" "}on a row to complete it. You can either{" "}
          <strong>attach it to an existing Full Title</strong>{" "}via the dropdown
          (it inherits that group&rsquo;s Type/Product/Function, still editable)
          or <strong>create a new Full Title</strong>{" "}and pick the three values
          yourself. <strong>Save &amp; Complete</strong>{" "}then stores them and
          moves the entry into the main list. All three are required: saving
          with any of them left on <em>Select&hellip;</em>{" "}reports what is
          missing and changes nothing, so an unreviewed entry can never slip
          into the catalogue.
        </p>

        <h3>Certification Mapping</h3>
        <p>
          The <strong>Certification</strong> column is only available for
          trainings of type <strong>Instructor-Led Training</strong>. It allows
          you to map an ILT to one or more Certifications that it leads to.
        </p>
        <ul>
          <li>
            When editing or adding an ILT, a checkbox list of all available
            Certifications is shown.
          </li>
          <li>
            Select one or more Certifications to create the mapping.
          </li>
          <li>
            This mapping is used by the <strong>Trained but not Certified</strong>{" "}
            report to identify students who completed the ILT but haven&apos;t
            obtained the associated Certification(s).
          </li>
          <li>
            Changing the training type away from ILT automatically clears the
            certification mapping.
          </li>
          <li>
            During import, multiple certifications can be specified as
            comma-separated values in a single cell.
          </li>
        </ul>

        <h3>Legacy Certifications &amp; Replacements</h3>
        <p>
          A <strong>Certification</strong> or <strong>Accreditation</strong> can
          be flagged as <strong>Legacy</strong> when it has been retired or
          superseded by a newer one.
        </p>
        <ul>
          <li>
            On the <strong>Full Title detail page</strong>, tick{" "}
            <strong>Mark this Full Title as Legacy</strong> to retire every
            Certification/Accreditation under it at once. (The Add Training modal
            and per-Title editor also expose the same <strong>Mark as Legacy</strong>{" "}
            control.)
          </li>
          <li>
            A <strong>Replaced by</strong> picker of all other{" "}
            <strong>Full Titles</strong>{" "}that contain a
            Certification/Accreditation then appears &mdash; select one or more.
            Multiple replacements are <strong>alternatives</strong>: holding any
            one of them counts as having migrated. Leave it empty for a certification
            retired with no successor.
          </li>
          <li>
            A <strong>Legacy</strong>{" "}badge appears in the catalogue, on the
            training detail page, and next to the training on each learner&apos;s
            record (with the replacement name). On this admin page the grouped
            row&apos;s badge is followed by an inline{" "}
            <em>&rarr; Replaced by: &lt;names&gt;</em> subtitle (or{" "}
            <em>&rarr; No replacement defined</em>), so you can audit
            replacements at a glance. Tick <strong>Show legacy only</strong> in
            the search bar to scope the list to retired Certifications/Accreditations.
          </li>
          <li>
            Changing the type away from Certification/Accreditation clears the
            legacy flag and replacements.
          </li>
          <li>
            During import, set a <strong>Legacy</strong> column to{" "}
            <code>Yes</code> and list replacement training titles
            (comma-separated) in a <strong>Replacement</strong> column. A
            replacement may be defined anywhere in the same file, including
            further down; one that names no Certification or Accreditation is
            reported in the import results and not saved.
          </li>
          <li>
            The <strong>Legacy Replacement Gap</strong>{" "}report uses this to find
            learners still holding a legacy certification who haven&apos;t taken the
            replacement.
          </li>
        </ul>
      </>
    ),
  },

  "companies": {
    title: "Companies",
    content: (
      <>
        <p>
          Companies group students into separate tenants. Every student is
          assigned to exactly one company, and Admin/User accounts can only see
          data for the companies they have been granted access to.
        </p>
        <h3>Managing companies</h3>
        <ul>
          <li><strong>Add Company</strong>{" "}&mdash; SuperAdmin only. Pick a unique name; the company becomes selectable in the global header switcher and in user/import/export forms.</li>
          <li><strong>Rename</strong>{" "}&mdash; Updates the company everywhere (students keep their assignments).</li>
          <li><strong>Delete</strong>{" "}&mdash; Only allowed when no students or scheduled exports reference the company. Reassign or remove dependents first.</li>
        </ul>
        <p>
          The default <strong>Unassigned</strong> company is created automatically
          on upgrade and holds students that existed before company support was
          added. Reassign students from there in <strong>Students &rarr; (row) &rarr; Edit</strong>.
        </p>
        <h3>Finding a company</h3>
        <p>
          The list is searched, sorted and paged on the server, so it stays
          quick with tens of thousands of companies. Type in the search box to
          match any part of a company&apos;s name, click the{" "}
          <strong>Name</strong> or <strong>Students</strong> column heading to
          sort (click again to reverse it), and use the pager below the table to
          move between pages or change how many are shown. Changing the search
          or the sort returns you to page 1. The search, sort and page are kept
          in the page address, so leaving the page and pressing{" "}
          <strong>Back</strong> brings the list back exactly as you left it.
        </p>
        <p>
          Every company field &mdash; the header switcher, user and API-key
          access lists, imports, scheduled exports, offerings, country sets and
          the student forms &mdash; is type-to-search: type part of a
          company&apos;s name and pick it from the matches. At most 50 matches
          are listed at once, with a count of how many more there are, so keep
          typing to narrow a long list. Fields that take several companies show
          the chosen ones as removable chips above the search.
        </p>
      </>
    ),
  },
  "user-management": {
    title: "User Management",
    content: (
      <>
        <p>
          Manage user accounts for the Training Tracker system. Only SuperAdmins
          can access this page.
        </p>

        <h3>Roles</h3>
        <table>
          <thead>
            <tr>
              <th>Role</th>
              <th>Access</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>SuperAdmin</strong></td>
              <td>Full system access — companies, users, training/region catalogs, backups, cleanup, updates. Sees every company.</td>
            </tr>
            <tr>
              <td><strong>Admin</strong></td>
              <td>Scoped to one or more assigned companies. Can edit students, run imports, and manage scheduled exports for those companies.</td>
            </tr>
            <tr>
              <td><strong>User</strong></td>
              <td>Read-only access to Dashboard, Students, Training, Reports, and Programs — limited to assigned companies. No edit/delete.</td>
            </tr>
          </tbody>
        </table>

        <h3>Features</h3>
        <ul>
          <li><strong>Add User</strong>{" "}&mdash; Create a new account with username, display name, password, role, and (for non-SuperAdmin roles) the companies they can see. The <strong>Require MFA at first login</strong> checkbox is on by default; the new user will be locked to the MFA enrolment page until they set up an authenticator.</li>
          <li><strong>Edit User</strong>{" "}&mdash; Change display name, role, or company assignments. Tick{" "}<strong>Require MFA at next login</strong> to force an existing user to enrol in MFA. Changing someone&apos;s role, or ticking that box, signs them out of any session they already have open, so the change applies on their very next click rather than whenever they next sign in &mdash; they simply log back in with their new role. Editing only a display name does not sign anyone out. If you change your own role, you stay signed in and keep working with the new role straight away.</li>
          <li>
            <strong>Reset Password</strong>{" "}&mdash; Set a new password for any
            user. This also signs that user out of every session they have open,
            so resetting a compromised account&apos;s password evicts whoever is
            using it. You must re-enter your own password (and MFA code, if you
            have MFA enabled) to confirm.
          </li>
          <li><strong>Disable MFA</strong>{" "}&mdash; Turn off multi-factor authentication for a user.</li>
          <li><strong>Disable / Enable Account</strong>{" "}&mdash; Suspend an account without deleting it &mdash; the power icon in the Actions column. A disabled user cannot sign in, and any session they already have open is signed out on their very next click. Nothing is lost: their role, company access, MFA setup and login history are all kept, so enabling the account restores it exactly as it was. You can record an optional reason, shown to other admins in the tooltip on the <em>Disabled</em> badge. You cannot disable your own account or the last SuperAdmin. A disabled account also cannot set up or confirm two-factor authentication, so suspending someone stops every route into their account, not just sign-in.</li>
          <li><strong>Delete User</strong>{" "}&mdash; Remove a user account. You cannot delete yourself or the last admin. Deleting also ends any session that user has open, the same way disabling does: their next click is refused and they are signed out. If you only want to stop someone signing in, disable the account instead &mdash; deleting is permanent and loses their history.</li>
        </ul>

        <h3>Columns</h3>
        <ul>
          <li><strong>Username</strong>{" "}&mdash; Stored in lowercase. Login is case-insensitive (typing <code>Alice</code>, <code>alice</code>, or <code>ALICE</code> all match the same account).</li>
          <li><strong>Role</strong>{" "}&mdash; The account&rsquo;s role, plus a grey <em>Disabled</em> badge if the account is suspended. Hover the badge to see who disabled it, when, and why. Disabled rows are greyed out.</li>
          <li><strong>MFA</strong>{" "}&mdash; <em>Enabled</em> (green) when the user has set up an authenticator, <em>Required</em> (amber) when an admin has flagged the user with <strong>mustEnableMfa</strong>{" "}but they haven&apos;t enrolled yet, otherwise <em>Off</em>.</li>
          <li><strong>Last login</strong>{" "}&mdash; Date and time of the most recent successful login (24-hour format).</li>
          <li><strong>Last IP</strong>{" "}&mdash; Source IP of the most recent login, taken from the <code>X-Forwarded-For</code> header.</li>
        </ul>

        <h3>Password Requirements</h3>
        <p>
          All passwords must meet the following complexity requirements:
          minimum 8 characters, at least one uppercase letter, one lowercase
          letter, one number, and one special character.
        </p>

        <h3>Multi-Factor Authentication (MFA)</h3>
        <p>
          Users can enable TOTP-based MFA using an authenticator app (Google Authenticator, Authy, etc.).
          When enabled, a 6-digit code is required after entering the password during login.
          Admins can disable MFA for any user from this page, or force enrolment with the{" "}
          <strong>Require MFA</strong> checkboxes in the Add and Edit User modals.
        </p>

        <h3>Brute-force protection</h3>
        <p>
          Login is defended on two levels. A <strong>per-IP limit</strong>{" "}caps
          attempts (10 per 15 minutes) so a single machine can&rsquo;t hammer the
          login form. On top of that, a <strong>per-account lockout</strong>{" "}kicks
          in after 5 consecutive failed attempts (wrong password or wrong MFA code)
          for the same account: the account is temporarily locked, and the lock
          window grows with each further failure (1 &rarr; 2 &rarr; 5 &rarr; 15
          &rarr; 30 minutes). A successful login clears it. This is what stops a
          spread-out attack that guesses one account&rsquo;s password from many
          different IP addresses. If a user reports being locked out after mistyped
          passwords, it clears itself once the window elapses. The limits are stored
          in the database, so they are not reset by a server restart.
        </p>
        <p>
          The <strong>Failed login attempts</strong>{" "}panel below the user table shows
          recent rejected logins (the username tried &mdash; including made-up ones
          from spray attacks &mdash; the source IP, the reason, and the time). A
          currently <strong>locked</strong> account shows a red <em>Locked</em> badge
          with an <strong>Unlock</strong> button, and any currently throttled IP can be
          cleared with <strong>Unblock IP</strong>. Unlocking lets that user (or IP) in
          again straight away; the log is kept for 30 days.
        </p>
        <p>
          A <strong>disabled</strong>{" "}account is refused with the same
          &ldquo;Invalid username or password&rdquo; message as a wrong password.
          That is deliberate &mdash; a distinct message would tell an attacker
          that the username is real. The attempt is recorded in the panel above
          as <em>Account disabled</em>, so you can still see that someone tried.
        </p>
      </>
    ),
  },

  account: {
    title: "My Account",
    content: (
      <>
        <p>View your account information and manage security and display settings.</p>

        <h3>Display Date Format</h3>
        <p>
          Choose how dates are shown to you across the app &mdash; pick{" "}
          <code>DD/MM/YYYY</code>, <code>MM/DD/YYYY</code>, or leave it set to{" "}
          <strong>Use system default</strong> to follow whatever the SuperAdmin has
          configured for the instance. Your choice only affects your view; the data
          itself is stored format-neutrally and other users keep their own preference.
        </p>

        <h3>Change Password</h3>
        <p>
          Click <strong>Change Password</strong> to update your password. You
          must enter your current password for verification, then provide a new
          password that meets the complexity requirements.
        </p>
        <p>
          Changing your password <strong>signs you out everywhere else</strong>.
          This browser stays signed in, but every other session on your account
          &mdash; another computer, a phone, a browser you forgot to sign out of
          &mdash; is ended the next time it does anything. So if you are changing
          your password because you think someone else has it, the change ends
          their session too rather than leaving it valid until it times out.
        </p>

        <h3>Multi-Factor Authentication (MFA)</h3>
        <p>
          Add an extra layer of security to your account by enabling TOTP-based
          multi-factor authentication. When enabled, you will need to enter a
          6-digit code from your authenticator app each time you sign in.
        </p>

        <h4>Enabling MFA</h4>
        <ol>
          <li>Click <strong>Enable MFA</strong> on the account page.</li>
          <li>Scan the QR code with your authenticator app (Google Authenticator, Authy, Microsoft Authenticator, etc.).</li>
          <li>Enter the 6-digit code shown in your app to verify and activate MFA.</li>
        </ol>

        <h4>Disabling MFA</h4>
        <p>
          Click <strong>Disable MFA</strong> and enter your password to confirm.
          An admin can also disable MFA for any user from the User Management page.
        </p>
      </>
    ),
  },

  "system-settings": {
    title: "System Settings",
    content: (
      <>
        <p>
          SuperAdmin-only page for instance-wide defaults. Settings here apply to
          every user unless they override the value on their own <strong>My Account</strong> page.
        </p>

        <h3>Default Date Format</h3>
        <p>
          Choose between <code>DD/MM/YYYY</code> (UK / EU) and <code>MM/DD/YYYY</code> (US).
          The setting controls two things:
        </p>
        <ul>
          <li>
            <strong>Imports</strong>{" "}&mdash; CSV / Excel uploads parse Completed Date cells
            against this format. If the file&apos;s dates clearly use the other format (e.g.
            month=15 in a system set to <code>DD/MM/YYYY</code>), the import pauses and
            asks before continuing &mdash; see <strong>Import &gt; Date Format Detection</strong>.
          </li>
          <li>
            <strong>Display</strong>{" "}&mdash; dates throughout the app render in this format
            for any user who hasn&apos;t set their own preference.
          </li>
        </ul>
        <p>
          Changing the setting is non-destructive: stored data is format-neutral, so
          switching back and forth only changes how dates are parsed and shown going
          forward.
        </p>

        <h3>Session Timeout</h3>
        <p>
          On the <strong>Session</strong> tab, set how long a signed-in user can be{" "}
          <strong>inactive</strong> before they are automatically signed out (default{" "}
          <strong>30 minutes</strong>, adjustable between 5 minutes and 24 hours).
        </p>
        <ul>
          <li>
            A warning dialog with a live countdown appears about a minute before the
            timeout, so an active user can click <strong>Stay signed in</strong> to
            continue.
          </li>
          <li>
            Ongoing activity keeps the session alive automatically &mdash; the timer
            only counts genuine inactivity.
          </li>
          <li>
            A fixed <strong>absolute cap</strong> (8 hours by default) still applies:
            every session ends once it reaches the cap, even for a continuously-active
            user, requiring a fresh sign-in.
          </li>
        </ul>
        <p>
          Changes take effect the next time a user signs in.
        </p>

        <h3>Branding</h3>
        <p>
          The <strong>Branding</strong>{" "}tab white-labels the app for your
          organisation. Everything here applies instance-wide and takes effect
          immediately &mdash; there is no reinstall, rebuild or restart.
        </p>
        <table>
          <thead>
            <tr>
              <th>Setting</th>
              <th>Where it shows</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Application name</strong></td>
              <td>
                The sidebar heading, the browser tab title, the login and setup
                pages, the About page, and the entry your users see in their
                authenticator app when they set up MFA. Up to 60 characters.
              </td>
            </tr>
            <tr>
              <td><strong>Show the name in the browser tab</strong></td>
              <td>
                On by default. Turn it off and the tab is left untitled, so the
                browser falls back to showing the address. Use this when you want
                no product name visible at all rather than a different one.
              </td>
            </tr>
            <tr>
              <td><strong>Brand colour</strong></td>
              <td>
                Re-tints every accent in the app &mdash; buttons, links, focus
                rings, active tabs and the selected navigation item &mdash; in both
                light and dark mode. Clear the field to return to the default blue.
              </td>
            </tr>
            <tr>
              <td><strong>Logo</strong></td>
              <td>
                The login, first-run setup and MFA-enrolment pages. PNG, JPEG,
                WebP or ICO, up to 512&nbsp;KB. Without one, a built-in shield icon
                is used.
              </td>
            </tr>
            <tr>
              <td><strong>Favicon</strong></td>
              <td>
                The browser tab icon. PNG or ICO, up to 128&nbsp;KB; square and at
                least 32&times;32 works best.
              </td>
            </tr>
            <tr>
              <td><strong>Login page switches</strong></td>
              <td>
                Hide the logo and/or the name on the login page independently &mdash;
                useful when your logo already contains the name, or when you want a
                plain sign-in form. The sidebar always shows the name.
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          <strong>Notes.</strong>{" "}Charts and PDF exports keep their own colour
          palette and are not re-tinted. If you pick a light brand colour the app
          warns you, because buttons use white text on that colour. SVG uploads
          are refused for security reasons &mdash; an SVG can carry scripts.
          Branding is included in configuration backups, and a full{" "}
          <strong>Wipe</strong> from Data Clean-Up resets it to the defaults.
        </p>
        <p>
          Use <strong>Reset to defaults</strong>{" "}to clear the name, colour, logo
          and favicon in one step. It doesn&apos;t touch any of your data.
        </p>
      </>
    ),
  },

  updates: {
    title: "Updates",
    content: (
      <>
        <p>
          Check for application updates, apply them, and configure automatic
          updates.
        </p>

        <h3>Current Version</h3>
        <p>
          Displays the currently installed version of Training Tracker. Click{" "}
          <strong>Check for Updates</strong> to query GitHub for the latest
          release.
        </p>
        <p>
          If your repository is <strong>private</strong>, you need to set a{" "}
          <code>GITHUB_TOKEN</code> environment variable so the app can
          authenticate with the GitHub API. To create one:
        </p>
        <ol>
          <li>
            Go to <strong>GitHub &gt; Settings &gt; Developer settings &gt;
            Personal access tokens &gt; Fine-grained tokens</strong>
          </li>
          <li>Generate a new token scoped to your Training Tracker repository</li>
          <li>
            Grant <strong>Contents: Read-only</strong> permission
          </li>
          <li>
            Add <code>GITHUB_TOKEN=&quot;your_token&quot;</code> to your{" "}
            <code>.env</code> file and restart the application
          </li>
        </ol>

        <h3>Node.js Runtime</h3>
        <p>
          Under the version number the page shows which Node.js release the
          application is running on. Node.js publishes security fixes of its
          own, separate from Training Tracker releases, and the application
          knows the minimum safe release for each Node.js line.
        </p>
        <p>
          When an update is applied and the server&apos;s Node.js is older
          than that minimum, the update upgrades it automatically within the
          same release line (for example 22.x to a newer 22.x, never 22 to 24)
          — provided Node.js was installed from the system package, which is
          what the installer does. A Node.js installed another way is left
          alone.
        </p>
        <p>
          If Node.js is still below the minimum, an amber notice on this page
          says so and gives the commands to upgrade it by hand. This usually
          means automatic upgrading was not possible on this server, or no
          update has been applied since the fix was published.
        </p>

        <h3>Operating System Security Updates</h3>
        <p>
          Training Tracker&apos;s updates cover the application and Node.js.
          Everything else on the server — PostgreSQL, OpenSSL and the rest of
          the operating system — gets its security fixes from the operating
          system itself. On Debian and Ubuntu that is done by a package called
          unattended-upgrades, which installs those fixes automatically each
          day.
        </p>
        <p>
          The installer asks whether to turn this on (the default answer is
          yes). It leaves alone a server whose settings already switch it off
          deliberately. This page shows whether it is on; when it is off, an
          amber notice says why and gives the commands to turn it on. Updating
          Training Tracker never changes this setting, because it affects the
          whole server.
        </p>

        <h3>Available Update</h3>
        <p>
          When an update is available, the release version, name, date, and
          release notes are displayed. Click <strong>Update Now</strong> to
          start the update process. The system will pull the latest code,
          install dependencies, run database migrations, rebuild the
          application, and restart the service.
        </p>

        <h3>Update Progress</h3>
        <p>
          During an update, a progress bar shows the current step. The progress
          panel pins to the top of the page while the update is running, so it
          stays visible as you scroll. The page also warns you if you try to
          refresh the tab or click a sidebar link before the update completes —
          the update itself continues in the background, but leaving the page
          hides the progress indicator. On completion, a success message is
          shown with the new version number.
        </p>

        <h3>Rollback &amp; Error Handling</h3>
        <p>
          Before starting an update, the system creates a backup of the current
          build and database. If any step fails (dependency installation,
          database migration, build, or service restart), the system
          automatically rolls back to the previous working version. The
          rollback restores the git state, build output, and database.
        </p>
        <p>
          The build step is the one most likely to fail on a small server,
          because rebuilding the application needs a fair amount of memory
          (roughly 2 GB) and the old version is still running while it happens.
          Two things guard against that. If memory looks tight, the app is
          paused for the length of the build and started again afterwards — you
          will see &quot;low memory &mdash; app paused&quot; in the progress
          panel. And if a build fails anyway, it is retried once with the app
          paused and the build cache cleared, which is usually enough to get it
          through.
        </p>
        <p>
          If both attempts fail, the update is rolled back and the error message
          says what actually went wrong &mdash; typically that the server ran
          out of memory (add RAM or swap and try again) or that a required build
          component could not be loaded. The full technical detail is kept in
          the Update Log.
        </p>

        <h3>Update Log</h3>
        <p>
          Click <strong>Update Log</strong> to view a detailed timestamped log
          of the most recent update. The log includes each step performed, any
          errors encountered, and rollback details if applicable.
        </p>

        <h3>Update Channels</h3>
        <p>
          The system supports three update channels controlled by the{" "}
          <code>UPDATE_CHANNEL</code> environment variable in your{" "}
          <code>.env</code> file. A channel is simply a branch the system
          tracks:
        </p>
        <ul>
          <li>
            <strong>stable</strong> (default) — Only shows full production
            releases. Recommended for production systems.
          </li>
          <li>
            <strong>beta</strong> — Tracks the <code>beta</code> branch. It
            updates only when a test build is deliberately cut, so it does{" "}
            <strong>not</strong> move every time a change lands. Use it for a
            system where you check a build before it reaches live systems. Like
            the dev channel it compares changes rather than version numbers, so
            its version stays at the last release until the next one is
            published.
          </li>
          <li>
            <strong>dev</strong> — Tracks the <code>dev</code> branch
            continuously, for development and testing systems. It does not
            wait for a release to be published: instead of comparing version
            numbers it compares the exact code your system was built from
            against the branch, so it tells you how many changes are waiting
            and lists them. Not recommended for production.
          </li>
        </ul>
        <p>
          The current channel is displayed as a clickable badge next to the
          version number. Click it to switch channels. Switching checks out the
          target branch, pulls the latest code, rebuilds, and restarts. When
          switching from dev back to stable, the system verifies that the latest
          stable release is at or ahead of your installed version to prevent
          downgrades. Pre-releases are marked with an amber{" "}
          <strong>Pre-release</strong> badge in the releases list.
        </p>
        <p>
          Because a dev system reports changes rather than a version, its
          version number stays put between releases. That is expected — the
          version now moves when a build is cut, not every time a fix lands.
        </p>

        <h3>Recent Releases</h3>
        <p>
          Shows details of the last 5 releases from GitHub. Click any release
          to expand and view its release notes. Your currently installed version
          is highlighted with a <strong>Current</strong> badge. On the dev
          channel, pre-releases are shown with a <strong>Pre-release</strong>{" "}
          badge. A link at the bottom takes you to the full releases page on
          GitHub.
        </p>

        <h3>Automatic Updates</h3>
        <p>
          Enable automatic updates to have the system check for and apply
          updates on a schedule. Configure the frequency (daily or weekly) and
          time. If an automatic update fails, it will be rolled back
          automatically. The update channel setting determines whether
          pre-releases are included in automatic update checks.
        </p>
      </>
    ),
  },

  backup: {
    title: "Backup & Restore",
    content: (
      <>
        <p>Create or restore full system backups.</p>

        <h3>Create Backup</h3>
        <p>
          Click <strong>Download Backup</strong> to generate and download a{" "}
          <code>.zip</code> file containing all system data. The backup
          includes:
        </p>
        <table>
          <thead>
            <tr>
              <th>File</th>
              <th>Contents</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>region_data.json</code></td>
              <td>All country/region mappings</td>
            </tr>
            <tr>
              <td><code>training_data.json</code></td>
              <td>All training program definitions</td>
            </tr>
            <tr>
              <td><code>students.json</code></td>
              <td>All student records</td>
            </tr>
            <tr>
              <td><code>training_taken.json</code></td>
              <td>All training completion records</td>
            </tr>
            <tr>
              <td><code>companies.json</code></td>
              <td>Companies (tenants)</td>
            </tr>
            <tr>
              <td><code>user_companies.json</code></td>
              <td>Which companies each user may access</td>
            </tr>
            <tr>
              <td><code>country_sets.json</code>, <code>country_set_members.json</code></td>
              <td>Each company&apos;s Country Sets and the countries in each</td>
            </tr>
            <tr>
              <td><code>program_company_settings.json</code></td>
              <td>
                Each partner&apos;s settings for a program (its By Country Set
                minimum and set, and its By Theatre minimum and target set),
                recorded by program, company and set name
              </td>
            </tr>
            <tr>
              <td><code>users.json</code></td>
              <td>
                User accounts. Password hashes and MFA secrets are included
                only when <strong>Include user credentials</strong> is ticked
              </td>
            </tr>
            <tr>
              <td><code>import_metadata.json</code></td>
              <td>Import timestamps</td>
            </tr>
            <tr>
              <td><code>backup_metadata.json</code></td>
              <td>
                Backup version, kind, creation timestamp, and whether
                credentials are included
              </td>
            </tr>
          </tbody>
        </table>

        <h3>Including user credentials</h3>
        <p>
          By default a backup <strong>excludes</strong> password hashes and MFA
          secrets. That keeps the file far less sensitive, but it also means the
          archive cannot recreate user accounts — restoring it leaves the
          accounts already on the system untouched rather than replacing them.
        </p>
        <p>
          To carry accounts across to a rebuilt server, tick{" "}
          <strong>Include user credentials</strong> before downloading. It is
          only offered for an archive that will actually be encrypted: the
          standard download needs <code>ENCRYPTION_KEY</code> to be set, and a
          portable backup is always passphrase-encrypted. Treat the resulting
          file like the password database. Scheduled backups have the same
          option in the Automatic Backups panel, also off by default.
        </p>
        <p>
          MFA secrets are re-encrypted with the target system&apos;s key during
          a restore, so a portable backup restored onto a machine with a
          different <code>ENCRYPTION_KEY</code> still leaves MFA working.
        </p>
        <p>
          When an <code>ENCRYPTION_KEY</code> is configured, a standard backup is
          encrypted with <strong>this server&apos;s</strong> key (saved as{" "}
          <code>.zip.enc</code>) and can only be restored on the same system.
        </p>

        <h3>Portable Backup</h3>
        <p>
          To restore on a <strong>different</strong> installation, click{" "}
          <strong>Portable backup&hellip;</strong> and choose a passphrase (at
          least 12 characters). The archive is encrypted from the passphrase
          rather than the server key, so it can be restored anywhere by
          re-entering the same passphrase. <strong>Keep the passphrase safe —
          the data cannot be recovered without it.</strong>
        </p>

        <h3>Config Backup</h3>
        <p>
          A <strong>config backup</strong> contains the reference dataset only
          — product types, regions, country sets, the training catalogue, OLX
          relationships, specialisations, programs (including their default
          minimum numbers of countries), partner specific program settings, import
          aliases, and system settings — and
          excludes students and training records. Use this to clone the
          catalogue/program setup into a freshly installed instance without
          carrying any learner data across. A config backup does not include
          companies, so its Country Sets and partner specific program settings are
          restored only to companies with the same name on the target system
          &mdash; create those companies first.
        </p>
        <p>
          Click <strong>Config Backup</strong> for the standard variant (tied
          to <code>ENCRYPTION_KEY</code>) or <strong>Portable config
          backup&hellip;</strong> for the passphrase-encrypted variant that
          restores anywhere. The archive is saved as{" "}
          <code>training-tracker-config-&lt;timestamp&gt;.zip[.enc]</code>.
        </p>
        <p>
          Restoring a config backup wipes and replaces the included reference
          tables but leaves <code>Student</code> and <code>TrainingTaken</code>
          {" "}rows untouched, so it&apos;s safe to run on a populated system
          when you just need to refresh the catalogue. The archive type is
          auto-detected on upload.
        </p>

        <h3>Restore from Backup</h3>
        <p>
          Click <strong>Upload Backup File</strong> and select a previously
          created backup file. For a <strong>portable</strong> backup, enter its
          passphrase in the <strong>Portable backup passphrase</strong>{" "}field
          (leave it blank for a standard backup). Because a restore replaces the
          whole dataset, you also <strong>re-enter your own account
          password</strong>{" "}(and a current MFA code if your account uses MFA)
          to confirm it&apos;s really you &mdash; a signed-in session on its own
          is not enough. A confirmation dialog will appear &mdash; type{" "}
          <code>RESTORE</code> to proceed.
        </p>
        <p><strong>What happens during restore:</strong></p>
        <ol>
          <li>
            All existing data is deleted (regions, training data, students,
            training records, import metadata).
          </li>
          <li>
            Data from the backup is inserted in the correct order to satisfy
            foreign key constraints.
          </li>
          <li>
            All operations run inside a single database transaction &mdash; if
            any step fails, no changes are made.
          </li>
        </ol>
        <p>
          <strong>User accounts and companies work differently from
          everything else:</strong>
        </p>
        <ul>
          <li>
            <strong>Accounts are only replaced when the archive can actually
            restore them</strong>{" "}&mdash; i.e. when it was created with{" "}
            <strong>Include user credentials</strong>. Otherwise the existing
            accounts are left exactly as they are, and the result banner says
            how many the archive held and that none could be restored. An
            archive without credentials can never leave you with an instance
            nobody can sign in to.
          </li>
          <li>
            <strong>Companies are matched by name and never deleted.</strong>{" "}A
            company already present here is reused; one that isn&apos;t is
            created. Students are re-pointed at the right company by name even
            when the two systems number them differently, and nothing else that
            references a company (offerings, scheduled exports, API-key grants)
            is disturbed.
          </li>
          <li>
            A restore that <em>would</em> leave no enabled SuperAdmin is{" "}
            <strong>refused</strong> before anything changes.
          </li>
          <li>
            Restoring accounts signs you out, since the restored accounts
            aren&apos;t the ones your session was issued for. Sign in again with
            an account from the archive.
          </li>
          <li>
            <strong>Restored accounts never carry an old session marker
            forward.</strong>{" "}Each account keeps a counter that is raised
            whenever its sessions are deliberately ended &mdash; a password
            change, an admin password reset, a role change &mdash; and a
            sign-in is accepted only while it is level with that counter. A
            backup stores the counter as it stood when the backup was taken,
            which is usually <em>lower</em>{" "}than the account&apos;s current
            one, so restoring it as-is would wind the marker backwards. Every
            restored account is therefore given a counter above everything that
            existed before the restore &mdash; both the live values being
            replaced and whatever the archive held &mdash; so a restore
            can&apos;t hand out a valid lease on an old sign-in, and an account
            number that is ever reused can&apos;t arrive carrying one.
          </li>
          <li>
            <strong>A credential-bearing archive is only accepted when it is
            encrypted.</strong>{" "}User credentials are only ever written into an
            encrypted backup, so an unencrypted archive that claims to include
            them is corrupt or was modified &mdash; the restore is refused rather
            than trusting the account data inside it.
          </li>
        </ul>
        <p>
          <strong>Country Sets</strong>{" "}are replaced from the archive when it
          carries them. Each set belongs to a company, and is restored to the
          same company: a full restore follows the companies it restores, and a
          config restore matches the company by name and only replaces the sets
          of the companies the archive names &mdash; every other company keeps
          its own sets, and the result says how many sets were replaced. A set whose company does
          not exist on this system is <strong>not restored</strong>{" "}rather than
          being given to another company, and the result says how many were left
          out. Sets from an archive taken before Country Sets became per-company
          are copied into every company. An archive taken before Country Sets
          existed carries
          none, and restoring it <strong>keeps the Country Sets already on this
          system</strong>{" "}(any member country the restore did not bring back is
          dropped from its set, and the result says how many). A config restore
          behaves the same way. Note that a backup containing Region or Country
          Set program requirements cannot be restored onto an older version of
          the app that does not know those levels &mdash; update that system
          first.
        </p>
        <p>
          <strong>Partner specific program settings</strong>{" "}(Admin &rsaquo; Partner Specific
          Program Settings) follow the same rules. Each is matched to its program, its
          company and both of its Country Sets by name. A full restore replaces
          them all; a config restore replaces only those of the companies the
          archive names. One whose company or program does not exist on this
          system is left out rather than given to another company, and one whose
          Country Set or target set no longer exists is kept with its minimums
          but without that set; the result says how many of each. An archive
          taken before partner settings existed keeps the settings already on
          this system, except for programs the restore removed.
        </p>
        <p>
          An archive written by a development build from before this release,
          when a program could be tied to one theatre, is converted as it is
          restored, the same way upgrading converts a database: that
          program&apos;s Country Set requirements become Target countries
          requirements and its minimum (and each partner&apos;s) becomes the By
          Theatre minimum. A warning in the result says when this happened.
        </p>
        <p>
          <strong>Important:</strong> Restoring a backup{" "}
          <strong>replaces all existing data</strong> other than the user
          accounts described above. Create a backup of the current system first
          if you need to preserve it. An archive that is larger than the server
          allows &mdash; either as a file, or in what its contents would unpack
          to &mdash; is refused before anything is read, so a corrupt or crafted
          file cannot exhaust the server&rsquo;s memory. Genuine backups are
          stored unpacked and are nowhere near those limits.
        </p>

        <h3>Automatic Backups</h3>
        <p>
          Enable automatic backups to have the system save a backup to a local
          directory on a schedule. Configure the backup location, retention
          count, frequency (daily or weekly), and time. <strong>Include user
          credentials</strong>{" "}is off by default &mdash; turn it on if you want
          a scheduled backup to be able to restore user accounts (it needs{" "}
          <code>ENCRYPTION_KEY</code> to be set, since scheduled backups are
          otherwise written unencrypted).
        </p>
        <ul>
          <li>
            <strong>Location</strong>{" "}&mdash; The directory where backups are
            saved. Click <strong>Browse</strong> to open a folder picker. You
            can also create new folders from the browser. The picker stays
            inside the server&rsquo;s backups folder &mdash; <code>backups</code>{" "}
            in the application directory unless <code>BACKUP_ROOT</code> is set
            in <code>.env</code> &mdash; and a location outside it is refused.
          </li>
          <li>
            <strong>Keep last N backups</strong>{" "}&mdash; When the number of
            saved backups exceeds this count, the oldest are automatically
            deleted.
          </li>
          <li>
            <strong>Run Backup Now</strong>{" "}&mdash; Immediately saves a backup
            to the configured location without waiting for the schedule.
          </li>
        </ul>
        <p>
          The schedule is stored by the app but carried out by the
          server&rsquo;s scheduled jobs, which check every five minutes whether a
          backup is due. If the machine was switched off at the scheduled time
          the backup runs later the same day rather than being skipped. Should
          those jobs not be installed, this page shows a warning naming the
          command to run &mdash; a schedule saved without them would never
          actually run.
        </p>

        <h3>Saved Backups</h3>
        <p>
          Lists all backup zip files in the configured directory. You can
          restore directly from a saved backup by clicking{" "}
          <strong>Restore</strong> next to the file, or delete individual
          backups with <strong>Delete</strong>.
        </p>
      </>
    ),
  },
  "scheduled-exports": {
    title: "Scheduled Report Exports",
    content: (
      <>
        <p>
          Scheduled Exports let you automatically generate and deliver reports
          on a recurring basis — daily, weekly, or monthly — without any manual
          steps.
        </p>

        <h3>Adding a Schedule</h3>
        <p>Click <strong>Add Schedule</strong> and configure:</p>
        <table>
          <thead>
            <tr><th>Field</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Name</strong></td><td>A descriptive label for this schedule</td></tr>
            <tr><td><strong>Report</strong></td><td>Which report to export (e.g. Expiring Soon)</td></tr>
            <tr><td><strong>Format</strong></td><td>CSV, Excel (XLSX), or PDF</td></tr>
            <tr><td><strong>Destination</strong></td><td>Where to send the file</td></tr>
            <tr><td><strong>Schedule</strong></td><td>Frequency, day, and time</td></tr>
          </tbody>
        </table>

        <h3>Destinations</h3>
        <table>
          <thead>
            <tr><th>Destination</th><th>What you need</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Local Filesystem</strong></td><td>A folder inside the server&rsquo;s exports folder</td></tr>
            <tr><td><strong>Email</strong></td><td>SMTP credentials + recipient address</td></tr>
            <tr><td><strong>Google Drive</strong>{" "}<em>(disabled by default)</em></td><td>An OAuth Client ID + Secret. Connect via the wizard — Training Tracker captures the refresh token automatically.</td></tr>
            <tr><td><strong>Box</strong>{" "}<em>(disabled by default)</em></td><td>A Custom App Client ID + Secret (User Authentication OAuth 2.0). Connect via the wizard — Training Tracker captures the refresh token automatically.</td></tr>
            <tr><td><strong>OneDrive</strong>{" "}<em>(disabled by default)</em></td><td>An Entra (Azure AD) Web app Client ID + Secret. Connect via the wizard — Training Tracker captures a delegated refresh token; uploads land in your own OneDrive.</td></tr>
          </tbody>
        </table>

        <h3>Cloud destinations are disabled by default</h3>
        <p>
          <strong>Google Drive</strong>, <strong>Box</strong> and{" "}
          <strong>OneDrive</strong>{" "}are switched off unless a server
          administrator enables them. While a provider is disabled it does not
          appear in the Destination list, in the Provider Credentials section or
          in the credential-expiry banner, and the server refuses to save,
          connect, test or run anything for it. If you do not see a cloud
          destination you expected, that is why.
        </p>
        <p>
          To enable one, a server administrator adds{" "}
          <code>CLOUD_EXPORT_PROVIDERS</code>{" "}to the server&rsquo;s{" "}
          <code>.env</code>{" "}file and restarts the app &mdash; for example{" "}
          <code>CLOUD_EXPORT_PROVIDERS=&quot;onedrive&quot;</code>, or{" "}
          <code>google-drive,box,onedrive</code>{" "}for all three. No rebuild is
          needed. Check first that your organisation has approved sending report
          data to that provider.
        </p>
        <p>
          <strong>On an upgraded server</strong>, a cloud provider that already
          had a saved credential or a schedule stays enabled until{" "}
          <code>CLOUD_EXPORT_PROVIDERS</code>{" "}is set, so nothing that worked
          before stops working; the Provider Credentials section says so.
          Disabling a provider deletes nothing: its schedules stay listed, marked{" "}
          <em>Not enabled on this server</em>, and report an error instead of
          running. You can still edit, pause or delete them, or move them to
          Local Filesystem or Email.
        </p>

        <h3>Connecting cloud providers (wizard)</h3>
        <p>
          This section applies only to cloud providers that have been enabled.
        </p>
        <p style={{ color: "#dc2626", fontWeight: "bold" }}>
          Cloud providers such as Google Drive, Box &amp; OneDrive require a business
          account and will not work with consumer accounts. You will also be
          required to expose the instance to the internet so that the OAuth
          process can complete.
        </p>
        <p>
          Each cloud destination has a <strong>Connect with …</strong> button
          that opens a guided OAuth wizard. The wizard:
        </p>
        <ol>
          <li>Shows the exact <strong>redirect URI</strong>{" "}to register in the provider&rsquo;s developer console (with a Copy button).</li>
          <li>Walks you through registering an OAuth app and grabbing the Client ID and Secret.</li>
          <li>Opens a popup to the provider&rsquo;s consent screen — sign in and approve.</li>
          <li>Captures the refresh token automatically and runs a Test Connection so you can see who you&rsquo;re connected as.</li>
        </ol>
        <p>
          If your install is behind a reverse proxy, make sure{" "}
          <code>X-Forwarded-Proto</code> and <code>X-Forwarded-Host</code> are
          forwarded — the wizard derives the redirect URI from those headers.
        </p>

        <h3>Provider credentials section</h3>
        <p>
          The <strong>Provider Credentials</strong> section lists every
          provider with a status badge: <em>Healthy</em>,{" "}
          <em>Expires in N days</em>, <em>Expired</em>, <em>Auth failed</em>,
          or <em>Not configured</em>. Cloud cards (enabled providers only) offer{" "}
          <strong>Connect/Reconnect</strong>, <strong>Test Connection</strong>,
          and <strong>Remove</strong>. Email keeps the inline SMTP form with
          its own <strong>Test Connection</strong> button.
        </p>
        <p>
          SMTP settings are checked when you save them: the host must be a
          hostname or an IP address and the port a whole number between 1 and
          65535, and anything the form does not recognise is refused. A typo is
          reported on the spot rather than turning up later as a delivery that
          silently never arrived. Leaving the password blank keeps the one
          already stored.
        </p>

        <h3>Mail server certificates</h3>
        <p>
          Training Tracker verifies the mail server&rsquo;s TLS certificate
          before it hands over the SMTP password. If your mail server presents a
          self-signed or otherwise untrusted certificate, tick{" "}
          <strong>Allow self-signed certificate (less secure)</strong>{" "}on the
          SMTP form and save.
        </p>
        <p>
          Leave it off wherever you can. With it on, a connection that has been
          intercepted looks exactly like a genuine one, and the SMTP password is
          what is at stake. The better fix is a certificate the server trusts.
        </p>
        <p>
          <strong>Changed behaviour:</strong>{" "}certificate checking used to be
          off for every SMTP credential. If scheduled mail stops going out after
          this update and the error reads{" "}
          <em>Could not connect to the configured host and port</em>, your mail
          server is presenting a certificate this server does not trust &mdash;
          either install a trusted certificate on the mail server, or tick{" "}
          <strong>Allow self-signed certificate</strong>{" "}on the SMTP
          credential and save.
        </p>

        <h3>Credential health monitoring</h3>
        <p>
          Cloud refresh tokens have a finite lifetime — Box tokens expire
          after 60 days unused, OneDrive after about 90. A red/amber banner
          appears at the top of the Dashboard and this page if any credential
          has expired or is approaching expiry, with a one-click{" "}
          <strong>Reconnect</strong> link.
        </p>
        <p>
          A daily cron script (<code>deploy/auto-credential-check.sh</code>)
          probes each credential and updates its health status, so the banner
          stays accurate even when no schedule runs that day. The installer sets
          this up for you in <code>/etc/cron.d/training-tracker</code>; it runs
          as the unprivileged service account.
        </p>
        <p>
          <strong>Fixed in 2.92:</strong>{" "}this daily check was previously
          rejected before it reached the application, so health status only ever
          refreshed when someone pressed <strong>Test Connection</strong> or a
          scheduled export ran. It now runs as intended; no setting needs
          changing.
        </p>

        <h3>Actions</h3>
        <p>
          Each schedule row has four action buttons: <strong>Run Now</strong>{" "}
          (immediately trigger the export), <strong>Enable/Disable</strong>{" "}
          (pause without deleting), <strong>Edit</strong>, and{" "}
          <strong>Delete</strong>. The <em>Last Run</em> column shows when the
          export last executed and whether it succeeded or failed.
        </p>

        <h3>How Scheduling Works</h3>
        <p>
          A cron job runs every minute on the server. It checks which enabled
          schedules are due at the current time and executes them
          automatically. No action is required from you once a schedule is
          saved and enabled.
        </p>
      </>
    ),
  },
  "admin-program-data": {
    title: "Program Data",
    content: (
      <>
        <p>
          The Program Data page lets you define the requirements for partner
          compliance programs. Each program automatically gets its own dashboard
          under <strong>Programs</strong>.
        </p>
        <p>
          The main page shows one <strong>box per program</strong>. Click a box to
          open that program&apos;s page, where you can add, edit, and delete its
          requirements. Use <strong>New Program</strong> to create a program (it
          persists straight away, even before you add any requirements, and can be given
          an optional description), the pencil
          icon on a box to <strong>rename</strong> a program (which also renames all
          of its requirements), and the bin icon to <strong>delete</strong> a program
          along with every one of its requirements. Import and Export cover all
          programs at once.
        </p>
        <p>
          <strong>Import replaces, it does not merge.</strong> For every program named in
          the file, its existing requirements are deleted and re-created from the file, so
          re-importing an edited export never duplicates rows (programs not in the file are
          left untouched). The preview warns you which programs will be replaced and asks
          you to tick a confirmation before importing. Export and import round-trip the full
          program structure — the program-level <strong>Deployment Handling</strong>{" "}and,
          for tiered programs, each tier&apos;s <strong>Tier Order</strong> and{" "}
          <strong>Tier Specialisations Required</strong> — so a program exported and
          re-imported unchanged is restored exactly (tiers with no requirements of their own
          travel as blank tier-definition rows). After a successful import the page header
          shows a <strong>Last imported</strong> date/time.
        </p>

        <h3>Tiered programs</h3>
        <p>
          Tick <strong>Tiered program</strong> when creating a program to unlock{" "}
          <strong>tiers</strong> (e.g. Tier A, B, C) that a partner reaches based on how
          many <strong>specialisations</strong>{" "}they have achieved. A specialisation is
          achieved when all of its qualifying (Sales/Pre-Sales) certification requirements are met
          by enough distinct people. On a tiered program&apos;s page a <strong>Tiers</strong>{" "}
          section lets you add tiers (name, ladder order, and how many specialisations each
          requires) and choose how <strong>Deployment</strong> certification requirements are handled:
        </p>
        <ul>
          <li><strong>Flat</strong> — each tier lists its own deployment certification requirements.</li>
          <li><strong>Per achieved specialisation</strong>{" "}— each achieved specialisation&apos;s
            own deployment certification requirements must be met (add these as requirements with
            purpose <em>Deployment</em>). The same set applies to every tier.</li>
          <li><strong>Per tier, per achieved specialisation</strong> — each tier lists its own
            deployment certification requirements <em>for each specialisation</em>, so they scale up the
            ladder. When adding a tier&apos;s deployment requirement you pick which specialisation
            it applies to. The tier is reached when <em>at least the required number of</em>{" "}
            specialisations each meet all of that tier&apos;s criteria — achieved <em>and</em>{" "}all
            of that tier&apos;s deployment certifications for that specialisation (a specialisation with no
            deployment certifications for the tier counts on qualification alone). Specialisations that
            aren&apos;t fully met don&apos;t count toward the total, so they don&apos;t block the
            tier once enough others are met. For example, Tier A might need 1 specialisation and no
            deployment certifications, Tier B 2 specialisations each with 3 deployment certifications, and Tier C 3
            specialisations each with 4 — so a partner with two specialisations fully deployed
            reaches Tier B even if a third specialisation&apos;s certifications aren&apos;t complete.</li>
        </ul>
        <p>
          Because compliance counts <strong>distinct people</strong>, a requirement for
          &ldquo;2 of Cert A or Cert B&rdquo; needs two <em>different</em> individuals — one
          person holding both certifications still counts once.
        </p>

        <h3>Required at every level</h3>
        <p>
          A tiered program&apos;s page has a <strong>Required at every level</strong>{" "}
          section for requirements that apply to the whole program rather than to one
          specialisation or tier — for example &ldquo;15 &times; Cert A across the
          theatre&rdquo;. Every tier needs them, in every deployment mode, whichever
          specialisations are achieved, so each is written once instead of being repeated
          under every tier. Use its <strong>Add</strong>{" "}button, or choose{" "}
          <strong>Applies to: Required at every level</strong>{" "}in the requirement form.
          They are always qualification requirements, and they do not count toward
          achieving any specialisation.
        </p>
        <p>
          Give one a <strong>Name</strong>{" "}in the requirement form — for example
          &ldquo;4 per target country &mdash; any sales certification&rdquo; — and the dashboard shows
          that name as its title, with the training and its alternatives on a smaller line
          beneath, which is far easier to read than a long list of alternatives. The name is
          optional, up to 120 characters, available on every requirement, and never changes
          how the row is counted.
        </p>
        <p>
          They exist only on tiered programs: a non-tiered program refuses them, and a
          program cannot be made non-tiered while it still has any — remove them first.
        </p>

        <h3>Target countries and minimum countries</h3>
        <p>
          A program can judge a partner over a whole theatre <em>and</em>{" "}over the
          partner&apos;s own chosen countries in it (&ldquo;15 &times; Cert A across
          EMEA&rdquo; plus &ldquo;4 &times; Cert A in each target country&rdquo;), alongside
          its By Country, By Country Set and other views:
        </p>
        <ul>
          <li>
            <strong>Target countries</strong>{" "}is a requirement level (shown as{" "}
            <em>In the viewed theatre (By Theatre view)</em>). Its requirements are counted in
            the program&apos;s <strong>By Theatre</strong>{" "}view over each partner&apos;s{" "}
            <strong>target countries</strong>: the countries in that partner&apos;s target
            Country Set that lie inside the theatre being viewed. Any theatre can be viewed.
            Total and In each country both work as usual.
          </li>
          <li>
            In the same By Theatre view, <strong>Theatre</strong>{" "}requirements still count
            across the whole theatre. A program with no Target countries requirements keeps
            the By Theatre view it always had.
          </li>
          <li>
            The <strong>By Country Set</strong>{" "}view counts Country Set requirements over
            the set being viewed, which by default is the partner&apos;s own set for that view.
          </li>
        </ul>
        <p>
          The <strong>Minimum countries</strong>{" "}card on the program&apos;s page (also in
          the New Program dialog) holds two optional defaults, each a whole number from 1 to
          1000: <strong>Minimum countries &mdash; By Country Set view</strong>{" "}(how many
          countries a partner&apos;s Country Set must hold) and{" "}
          <strong>Minimum target countries &mdash; By Theatre view</strong>{" "}(how many of a
          partner&apos;s target countries must lie inside the viewed theatre; used only when
          the program has Target countries requirements). Below the minimum no tier is reached
          in that view. Each partner can have their own minimums, and their own sets, on{" "}
          <strong>Admin &rsaquo; Partner Specific Program Settings</strong>{" "}(the{" "}
          <strong>Partner settings</strong>{" "}link on the card); a partner without their own
          minimum uses the program&apos;s default, and with neither there is no minimum.
        </p>
        <p>
          A program&apos;s <strong>description</strong>{" "}shows on its box, on its card on
          the Programs page and at the top of its dashboard. Change or clear it with{" "}
          <strong>Edit details</strong>{" "}at the top of the program&apos;s page.
        </p>
        <p>
          The <strong>Theatres included</strong>{" "}card says which theatres the program
          operates in. Leave every box unticked to include them all. An excluded theatre is
          left out of the <strong>By Theatre</strong>{" "}view, of the Global compliant-theatre
          count and of every per-theatre minimum, and a Compliance Planning theatre plan for
          it plans nothing. Global head counts still count everyone.
        </p>

        <h3>Fields</h3>
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Program Name</strong></td>
              <td>The name of the partner program. Each unique name gets its own compliance dashboard.</td>
            </tr>
            <tr>
              <td><strong>Specialisation</strong></td>
              <td>The product or solution area for this requirement. Managed via a controlled list — click + to add new ones.</td>
            </tr>
            <tr>
              <td><strong>Level</strong></td>
              <td>Whether this requirement applies at Country, Region, Country Set, Target countries, Theatre, or Global level. Each dashboard view reads only the requirements at its own level — see <em>Levels and count modes</em> below — except By Theatre, which reads Theatre and Target countries requirements together.</td>
            </tr>
            <tr>
              <td><strong>Count mode</strong></td>
              <td>Region, Country Set and Target countries requirements only. <strong>Total across the area</strong>{" "}counts distinct holders anywhere in the region, set or target countries; <strong>In each country</strong>{" "}requires every country in it to reach the quantity on its own. Every other level always counts in total.</td>
            </tr>
            <tr>
              <td><strong>Type</strong></td>
              <td>Certification, Accreditation, or Instructor-Led Training.</td>
            </tr>
            <tr>
              <td><strong>Training</strong></td>
              <td>The specific training required, filtered by the selected Type. Each training name is listed once, even if it&apos;s backed by more than one catalogue record — the requirement counts anyone holding <em>any</em> record under that name.</td>
            </tr>
            <tr>
              <td><strong>Quantity Required</strong></td>
              <td>For Country/Theatre: number of people needed in that country or theatre. For Region/Country Set/Target countries: the number of people needed across the whole area (<em>Total</em>) or in every one of its countries (<em>In each country</em>). For Global with training: number of people globally. For Global without training: number of compliant theatres needed.</td>
            </tr>
            <tr>
              <td><strong>Minimum per Theatre</strong></td>
              <td>Optional, and <strong>Global-level only</strong>. For a Global requirement with training — the minimum number of certified people required per theatre. When set, the dashboard shows a per-theatre breakdown. It is not offered at any other level, and an import row that supplies one for another level has it dropped with a warning.</td>
            </tr>
          </tbody>
        </table>

        <h3>Adding Requirements</h3>
        <p>
          Open a program&apos;s box, then use <strong>Add Requirement</strong>{" "}to create a
          single entry — the requirement is automatically attached to the program whose
          page you&apos;re on. For Global-level requirements, check <strong>No specific
          training</strong> if the entry counts compliant theatres, or leave unchecked to
          specify a training title with a global quantity (and optional per-theatre
          minimum). Specialisations are shared across programs and can be added inline via
          the <strong>+</strong> next to the Specialisation dropdown in the requirement form.
        </p>
        <p>
          A program&apos;s requirements table can be narrowed with the{" "}
          <strong>Specialisation</strong>, <strong>Level</strong>, <strong>Type</strong>{" "}
          and <strong>Count Mode</strong>{" "}filters in the column headers; use{" "}
          <strong>Clear Filters</strong> to reset them. The Count Mode column shows a dash
          for levels where a count mode does not apply.
        </p>

        <h3>Levels and count modes</h3>
        <p>
          <strong>Region</strong> and <strong>Country Set</strong>{" "}requirements are
          written once and apply to <em>whichever</em>{" "}region or country set is being
          viewed on the dashboard — a Region requirement is not tied to one named region.
          Country Sets are custom groups of countries that each company manages
          for itself under <strong>Admin &rsaquo; Country Sets</strong>; a Country
          Set requirement is counted over the viewed company&apos;s own set.{" "}
          <strong>Target countries</strong>{" "}requirements likewise apply to whichever
          theatre is viewed, over the partner&apos;s target countries in it.
        </p>
        <p>
          Because these levels span several countries, each of their requirements has a{" "}
          <strong>count mode</strong>:
        </p>
        <ul>
          <li>
            <strong>Total across the area</strong>{" "}— distinct holders anywhere in the
            region or set count toward the quantity.
          </li>
          <li>
            <strong>In each country</strong>{" "}— every country in the region or set must
            reach the quantity on its own. A region or set with no countries in it never
            meets such a requirement.
          </li>
        </ul>
        <p>
          The two can be combined. A specialisation that needs{" "}
          <em>4 &times; Cert A in each country</em>{" "}plus <em>2 &times; Cert B in total</em>{" "}
          is achieved only when both hold, and only then does it count toward a tier.
        </p>
        <p>
          <strong>By Region reads Region requirements only.</strong>{" "}It used to be built
          from the Country requirements, pooled across the region&apos;s countries with the
          per-country quantity unchanged. A program with only Country requirements no longer
          offers a By Region view; to keep one, add Region requirements (count mode{" "}
          <em>Total</em>) that mirror the Country ones.
        </p>

        <h3>Alternative Trainings (OR Logic)</h3>
        <p>
          Check <strong>Accept alternative trainings</strong> to specify other
          certifications, accreditations, or trainings that also satisfy a requirement.
          For example, if a requirement needs 5 people with a particular
          certification, you can add another equivalent certification as an
          alternative — students with either training (or a mix of both) count
          toward the 5.
        </p>
        <p>
          Each alternative has its own Type and Training selection. Students are
          deduplicated — a student with both the primary and an alternative training
          counts only once.
        </p>

        <h3>Bulk Import</h3>
        <p>
          Use the <strong>Import</strong> button to upload a CSV or Excel file containing
          multiple requirements at once. Click <strong>Download Template</strong> in the
          import dialog to get a CSV template with example rows.
        </p>
        <p>
          Expected columns: Program Name, Specialisation, Level, Count Mode, Training Type,
          Training, Quantity Required, Minimum per Theatre, Alternatives, plus the optional
          program-level <strong>Country Set Minimum Countries</strong>{" "}and{" "}
          <strong>Target Minimum Countries</strong>{" "}columns and an optional{" "}
          <strong>Requirement Name</strong>{" "}(the rule&apos;s name, up to 120 characters)
          and an optional <strong>Included Theatres</strong>{" "}(the program&apos;s theatres
          separated by semicolons, or <em>All</em>; a blank cell leaves the setting alone)
          and an optional <strong>Program Description</strong>{" "}(the first value per program
          is used; a blank cell keeps the current description).
          Column names are
          matched case-insensitively. Specialisations are auto-created if they don&apos;t
          exist. Training is matched by display name against the training catalog.
          Alternatives are specified as pipe-separated training names (e.g.,
          &quot;Training A|Training B&quot;).
        </p>
        <p>
          <strong>Level</strong>{" "}accepts Country, Region, Country Set, Target Countries,
          Theatre or Global.{" "}
          <strong>Count Mode</strong>{" "}accepts <em>Total</em>{" "}or <em>Each country</em>;
          a blank cell means Total, so older files without the column import unchanged.{" "}
          <em>Each country</em>{" "}on a Country, Theatre or Global row is an error, as is an
          unrecognised value. A <strong>Minimum per Theatre</strong>{" "}on a row that is not
          Global is dropped and reported as a warning in the preview.
        </p>
        <p>
          The two minimum columns take a whole number from 1 to 1000. The first value given
          for a program wins (a different one on a later row is a warning), and a blank or
          missing cell leaves the stored setting alone, so older files import unchanged; a
          minimum is cleared in the editor, not by import. A row with a Level but a blank
          Specialisation <em>and</em>{" "}a blank Tier is a{" "}
          <strong>Required at every level</strong>{" "}requirement on a tiered program, and an
          error on any other. The export writes all of this back out, including a settings-only
          row for a program with minimums but no requirements yet, so it round-trips.
        </p>
        <p>
          Files exported by an earlier version still import: a{" "}
          <strong>Default Minimum Countries</strong>{" "}column is read as Target Minimum
          Countries, and an <strong>Anchor Theatre</strong>{" "}value is ignored with a warning
          while that program&apos;s Country Set rows are imported as Target countries rows.
        </p>
        <p>
          Use <strong>Validate</strong> to check all rows for errors before committing,
          then <strong>Import</strong> to write the data.
        </p>

        <h3>Export</h3>
        <p>
          Use the <strong>Export</strong> button to download the current data as
          CSV, Excel, or PDF.
        </p>
      </>
    ),
  },
  "compliance-planning": {
    title: "Compliance Planning",
    content: (
      <>
        <p>
          Compliance Planning is the <strong>action layer</strong> over the
          program dashboards. The dashboards tell you <em>where the gaps are</em>;
          this page tells you <em>who to move, in what order, for the least
          effort</em> — floating the easy wins to the top.
        </p>
        <p>
          Program requirements are <strong>counts, not per-person mandates</strong>{" "}
          (&ldquo;3 people in the UK hold Cert A&rdquo;), so a plan computes the
          shortfall per requirement and then nominates the cheapest specific people
          to close it. It uses exactly the same distinct-holder counting — and the
          same <strong>scope rules</strong> — as the dashboards, so the two never
          disagree.
        </p>
        <p>
          The headline metric is <strong>People to certify</strong>: how many
          people still need to earn a certification to close the plan&apos;s gaps.
          It&apos;s <em>deduplicated</em>{" "}— if one person&apos;s single exam
          satisfies several requirements at once, they count once.
        </p>
        <p>
          That dedup applies to <em>certifications</em>{" "}as well as to named
          people. Where several specialisations require the{" "}
          <strong>same</strong>{" "}certification over the same population, one
          group of people earning it closes all of them — so three
          specialisations each needing 2 holders of one certification cost{" "}
          <strong>2</strong>{" "}people, not 6. Those requirements are tagged{" "}
          <strong>shared</strong>{" "}in the roadmap, with the other specialisations
          named on hover.
        </p>
        <p>
          The consequence is worth expecting: each specialisation block shows what
          it costs <em>on its own</em>, so the blocks can add up to more than the
          program&apos;s headline. The headline is the one that counts a shared
          certification once, and it is the number of people you actually need.
        </p>

        <h3>Reading the plan</h3>
        <p>
          Below the metric cards the results are split into three tabs:{" "}
          <strong>Plan</strong>, <strong>People</strong>{" "}and{" "}
          <strong>Renewals</strong>{" "}(only while a renewal window is set).
          Clicking a metric card opens the tab behind it.
        </p>
        <ul>
          <li>
            <strong>Plan</strong>{" "}— one card per program, summary first: the
            number of <strong>people to certify</strong>{" "}and a numbered{" "}
            <strong>What it takes</strong>{" "}checklist, one step per part of the
            plan, each with a tick, warning or cross and what it adds. Click a step
            to open its detail table; specialisations the plan doesn&apos;t use are
            under <strong>Other options</strong>. Inside a table, requirements that
            are already met are folded behind{" "}
            <strong>Show N met requirements</strong>, and a long list of accepted
            certifications shows its first one and a{" "}
            <strong>+ N alternatives</strong>{" "}link (give a requirement a name in
            Program Data to show that instead).
          </li>
          <li>
            <strong>Counting a certification once</strong>{" "}— one person
            certified counts toward every requirement that accepts their
            certification. If a specialisation needs 2 &times; Cert A and the
            program also needs 8 people holding any of Certs A&ndash;H, the 2
            people certified in Cert A are 2 of the 8. A step that adds nobody
            for this reason reads <strong>Covered by other steps</strong>, and
            the requirement shows a <strong>shared with</strong>{" "}tag.
          </li>
          <li>
            <strong>People</strong>{" "}— who to certify. The{" "}
            <strong>Recommended</strong>{" "}list is the cheapest people the plan
            picks; <strong>All eligible</strong>{" "}shows everyone who could be.
          </li>
          <li>
            <strong>Renewals</strong>{" "}— one row per person, with each
            certification that expires inside the window and its date.
          </li>
        </ul>

        <h3>Choosing a target</h3>
        <p>
          Pick a <strong>Scope</strong> (Global / Theatre / Region / Country Set /
          Country) and one or more <strong>programs</strong>. Region and Country Set
          are offered only when at least one program has requirements at that
          level, since there would be nothing to plan otherwise. Country Set also
          needs the selected company to have at least one Country Set: sets
          belong to a company, so the list shows only that company&apos;s own,
          and it changes when you switch company in the header. For each program
          you choose what to aim at:
        </p>
        <ul>
          <li>
            <strong>Tiered programs</strong> — target a <strong>tier</strong> (the
            tool recommends exactly as many specialisations as the tier still needs,
            ranked by what each one adds{" "}<em>given the ones already
            recommended</em>{" "}— so a certification two specialisations share is
            paid for once, and the recommended blocks add up to the program&apos;s
            headline. A specialisation that could be swapped in for one of them at
            no extra cost is flagged{" "}
            <strong>Equal-cost alternative</strong>), or specific specialisation(s).
          </li>
          <li>
            <strong>Flat programs</strong> — pick specialisation(s) or{" "}
            <strong>all requirements</strong>.
          </li>
        </ul>
        <p>
          Mixed selections are supported (e.g. a tier in one program plus all
          specialisations in another) in a single plan.
        </p>

        <h3>Required at every level</h3>
        <p>
          A tiered program&apos;s <strong>Required at every level</strong>{" "}
          requirements (set in Program Data) appear as their own block at the top of
          the roadmap, badged <strong>Every tier</strong>. A tier target always pays
          for them, on top of the specialisations it recommends &mdash; and a
          specialisation that shares a certification with them is ranked on what it
          adds beyond them &mdash; so the tier&apos;s headline includes the people
          they need. An <strong>all requirements</strong>{" "}target includes them too.
          A <strong>specific specialisation(s)</strong>{" "}target leaves them out,
          since they belong to no specialisation; target a tier to see what reaching
          a level really takes.
        </p>

        <h3>Target countries and minimum countries</h3>
        <p>
          Every program can be planned at every scope. Under the{" "}
          <strong>Theatre</strong>{" "}scope, when a selected program has Target countries
          requirements and the company has Country Sets, a{" "}
          <strong>Target countries from</strong>{" "}picker appears. Its blank option,{" "}
          <strong>Partner&apos;s configured set</strong>, uses each program&apos;s own target
          set from <strong>Admin &rsaquo; Partner Specific Program Settings</strong>{" "}(and names the set used
          once the plan loads); or pick one set for every program. Under the{" "}
          <strong>Country Set</strong>{" "}scope a blank set likewise means each
          program&apos;s own partner set, so a plan runs without choosing one.
        </p>
        <p>
          A program with Target countries requirements is planned over two areas at once
          under the Theatre scope: Theatre requirements across the theatre and Target
          countries requirements over the target countries (the set&apos;s countries inside
          that theatre). The roadmap says which each row is counted over, and a line under the
          target&apos;s headline lists the target countries and the minimum, with a blue note
          for any set countries outside the theatre, which do not count. A Country Set plan
          shows the set and its minimum the same way. Someone certified in a target country
          counts toward that country <em>and</em>{" "}the theatre-wide figure, so a per-country
          requirement and a theatre-wide one on the same certification are not charged twice.
        </p>
        <p>
          If the partner&apos;s set holds <strong>fewer countries than its minimum</strong>{" "}
          for that view, a red <strong>blocker</strong>{" "}leads the target: &ldquo;Name N more
          target countries in EMEA in Admin &rsaquo; Country Sets&rdquo;, or &ldquo;Add N more
          countries to Set A&hellip;&rdquo;. No tier is reached until that is done, and no
          amount of certifying people fixes it, so it is never counted in{" "}
          <strong>People to certify</strong>{" "}&mdash; the requirements over the countries the
          partner does have are still costed. The whole-page export adds a{" "}
          <strong>Blockers</strong>{" "}section (with <strong>View</strong>{" "}and{" "}
          <strong>Theatre / Country Set</strong>{" "}columns) when there is one, and on a plan
          that includes a program with Target countries requirements the CSV and Excel roadmap
          and requirements-at-risk sections end with a <strong>Population</strong>{" "}column.
        </p>
        <p>
          Your selection — scope, programs, targets and the renewal window — is
          kept in the page address. Open someone&apos;s record from any of the
          tables below and press <strong>Back</strong>{" "}and you return to the
          same plan rather than a blank one, and you can bookmark or share a
          plan as a link.
        </p>

        <h3>Candidate ranking</h3>
        <p>For each gap, candidates are ranked cheapest-first:</p>
        <ul>
          <li>
            <strong>Renewal (expiring)</strong> — holds the required certification today,
            but it expires inside the renewal window. Only offered when{" "}
            <strong>Plan for this window</strong> is ticked (see below).
          </li>
          <li>
            <strong>Easy win</strong> — completed an ILT/OLX that leads to the
            required certification but never earned it; needs only the exam.
          </li>
          <li>
            <strong>Lapsed</strong> — held the certification but it expired; needs only a
            renewal.
          </li>
          <li>
            <strong>Legacy upgrade</strong> — holds a legacy certification whose replacement
            is the required certification.
          </li>
          <li>
            <strong>Net-new</strong>{" "}— needs the full ILT/OLX &rarr; certification path.
            Reported as a remaining count rather than named people.
          </li>
        </ul>
        <p>
          Because a person can only be <strong>spent once</strong>, the plan
          allocates candidates across the whole target. The{" "}
          <strong>&ldquo;Who to certify&rdquo;</strong> table lists one row per person
          with every gap they close (expand a row for detail) — so someone whose
          single exam closes the same certification in several places appears once. Two
          at-a-glance columns show <strong>which specialisation(s)</strong> that
          person would help fulfil and the <strong>relevant training they already
          hold</strong>{" "}(the ILT/OLX behind an easy win, the legacy certification behind a
          legacy upgrade, or the certification they let expire) — so it&apos;s obvious
          why they&apos;re a cheap candidate. A requirement every tier needs shows as{" "}
          <strong>Required at every level</strong>. Expanding a row spells each gap out
          in <strong>plain language</strong>{" "}— e.g. &ldquo;They have taken{" "}
          <em>Training A</em>, so they only need to pass the exam. That counts toward{" "}
          <em>Cert A</em>{" "}(Specialisation Y).&rdquo; For a lapsed renewal it names the
          certification they actually held and the date it expired. Beneath that,{" "}
          <strong>The same certification also counts toward</strong>{" "}lists every
          other requirement it would feed, including ones that are already met (which
          is why those are not counted as gaps closed).
        </p>
        <p>
          The People tab&apos;s <strong>All eligible</strong>{" "}toggle lists the{" "}
          <strong>full pool</strong>{" "}—
          everyone who already holds qualifying training and could be certified, not
          just the cheapest subset the plan nominates. Use it to pick alternatives
          (e.g. someone in a particular country) when the recommended person
          isn&apos;t the one you want to move.
        </p>
        <p>
          <strong>Over the public API</strong>, a plan is available at{" "}
          <code>/api/public/v1/programs/planning</code> &mdash; but{" "}
          <strong>as aggregates only</strong>. A third-party system holding an API
          key receives the roadmap, each requirement&rsquo;s gap and cost, the
          requirements that upcoming expiry breaks, and the totals. It never
          receives the named people on this page: &ldquo;Who to certify&rdquo;,
          &ldquo;All eligible candidates&rdquo; and the named rows under
          &ldquo;Renewals at risk&rdquo; stay inside the app. A Country Set plan
          needs the request narrowed to a single company &mdash; a key granted
          several companies must pass <code>?companyId=</code>{" "}&mdash; because
          each company has its own sets.
        </p>

        <h3>Scope &amp; renewals</h3>
        <p>
          Each scope plans against <strong>only its own-level requirements</strong>,
          exactly like the program dashboards: choosing a <em>country</em>{" "}shows
          that country&apos;s Country-level requirements — not the theatre-wide
          requirement above it. Select the <em>theatre</em> if you want to plan
          against theatre-level requirements. A <em>region</em>{" "}plans the
          Region-level requirements over that region&apos;s countries, and a{" "}
          <em>country set</em>{" "}plans the Country Set requirements over the
          countries in the selected company&apos;s set. (A region used to plan the Country requirements
          pooled across its countries; it no longer does, matching the
          dashboards.)
        </p>
        <p>
          A Region or Country Set requirement counted <strong>in each
          country</strong>{" "}is planned <strong>country by country</strong>: each
          country&apos;s gap is its own, and only people in that country can close
          it, so a shortfall of 1 in one country and 2 in another is 3 people to
          certify. The roadmap folds those countries back under one row &mdash;{" "}
          <em>4 &times; Cert A &mdash; each country</em>{" "}&mdash; saying how many
          countries are short, and expands to one line per country. People
          certified to close the per-country gaps also count toward a{" "}
          <em>total</em>{" "}requirement on the same certification in that area, so
          the two are never charged twice. A region or set with no countries in it
          shows the requirement as unmet rather than dropping it. In the CSV and
          Excel exports an each-country requirement is one row per country, with{" "}
          <strong>Count Mode</strong>{" "}and <strong>Country</strong>{" "}columns
          added at the end.
        </p>
        <p>
          The <strong>Renewal window</strong> (Off / 1 / 3 / 6 / 12 months) projects
          compliance forward, so you can see what upcoming expiry does to it. With a
          window selected, attained figures read <strong>current &rarr; projected</strong>{" "}
          (e.g. <em>16 &rarr; 3</em>) with a <strong>&#9660;N expiring</strong> note, and
          anything that is met <em>today</em> but falls below its requirement by the end
          of the window is shaded <strong>amber</strong> and badged{" "}
          <strong>&ldquo;At risk in Nmo&rdquo;</strong> alongside its green{" "}
          <strong>Achieved</strong>{" "}badge — it is compliant now and won&apos;t be then.
          The <strong>Renewals</strong>{" "}tab lists the holders whose training
          expires &mdash; one row per person, naming each certification and when it
          expires &mdash; led by a summary of exactly which requirements their expiry
          breaks.
        </p>
        <p>
          That list covers <em>every</em> requirement on the page. Most are{" "}
          <strong>on the recommended path</strong>{" "}— the requirements the plan is
          costed against, where the renewals counted in{" "}
          <strong>People to certify</strong>{" "}come from. Ones marked{" "}
          <strong>reference</strong>{" "}belong to requirements the plan
          doesn&apos;t route through; nothing there is counted, but the expiry is
          just as real, so it is shown rather than hidden. For a tiered program the
          cheapest path can change as you widen the window, so listing only the
          recommended path meant a 6-month window could show{" "}<em>fewer</em>{" "}
          at-risk renewals than a 3-month one. The count beside the heading — and the{" "}
          <strong>Renewals at risk</strong>{" "}metric box — is one per{" "}
          <em>person and certification</em>, so someone with two certifications
          expiring is counted twice.
        </p>
        <p>
          By default the window is <em>informational</em>: the KPIs and
          &ldquo;Who to certify&rdquo; still answer &ldquo;what is broken today?&rdquo;.
          Tick <strong>Plan for this window</strong> to fold it in — gaps are then sized
          from the projected figure, <strong>People to certify</strong>{" "}includes the
          renewals needed to hold compliance through the window, and those people appear
          in &ldquo;Who to certify&rdquo; as <strong>Renewal (expiring)</strong>{" "}
          candidates. For a tiered program this can change which specialisations are
          &ldquo;Recommended&rdquo;, since one that lapses inside the window no longer
          counts toward the tier.
        </p>

        <h3>Export</h3>
        <p>
          Use <strong>Export report</strong> in the page header to download the{" "}
          <em>whole plan</em>{" "}as one file — the KPI totals, the aggregate
          roadmap (every requirement gap), the &ldquo;Who to certify&rdquo;
          candidate list, and the renewals-at-risk list — in CSV, Excel, or PDF.
          The candidate list and the renewals list also keep their own
          per-section export buttons for a quick single-table download.
        </p>
        <p>
          <strong>CSV and Excel</strong>{" "}are the wide data tables you pivot and
          filter in a spreadsheet, and they are unchanged: Excel gives each
          section its own sheet, CSV concatenates them with section titles, and
          both carry every column — including the ones the page keeps out of
          sight, such as email addresses and the separate projected, expiring and
          projected-gap figures.
        </p>
        <p>
          <strong>The PDF mirrors the page.</strong>{" "}It opens with the same
          coloured metric cards that sit at the top of the plan and then, when a
          renewal window is selected, the note explaining what the projection
          means and how to read the colours. The roadmap prints one section per
          program carrying that program&rsquo;s headline sentence, and inside it a
          card per specialisation with its <strong>Achieved</strong>,{" "}
          <strong>At risk in Nmo</strong>{" "}or <strong>Recommended</strong>{" "}
          badge, its cost line and its shared-certification footnote.
        </p>
        <p>
          Requirements keep the page&rsquo;s combined figures instead of being
          split across a dozen thin columns — one <em>Have / Need</em>{" "}cell
          reading <em>4 &rarr; 2 / 4</em>{" "}with its expiring note beneath — and
          the same red / amber / green shading, so met, at-risk and short read
          as clearly on paper as on screen. Each candidate&rsquo;s reasons print
          as indented lines under their row, the way the page shows them when you
          expand it, and a section with nothing in it prints its explanation
          rather than an empty header row. <strong>Renewals at risk</strong>{" "}
          keeps the amber callout naming the requirements those expiries break.
        </p>
        <p>
          With a renewal window selected the file name carries the window (and{" "}
          <em>-planned</em>{" "}when you are planning for it), and the CSV and
          Excel roadmap gains projected columns plus a{" "}
          <strong>Requirements at risk</strong>{" "}section.
        </p>
      </>
    ),
  },
  programs: {
    title: "Programs",
    content: (
      <>
        <p>
          <strong>Programs</strong>{" "}lists every partner program set up on this
          system. Each card opens a compliance dashboard showing how the program
          is tracking against its requirements.
        </p>
        <p>
          The list is data-driven: a program appears here once it has
          requirements defined in <strong>Admin &rsaquo; Program Data</strong>{" "}
          (or, for a tiered program, once it has tiers). If a program you expect
          is missing, its requirements have not been added yet.
        </p>

        <h3>Compliance Planning</h3>
        <p>
          The <strong>Compliance Planning</strong>{" "}link is the action layer over
          these dashboards. Where a dashboard tells you <em>where</em>{" "}you fall
          short, planning tells you <em>who</em>{" "}to certify to close the gap —
          and picks the cheapest route, so one person&apos;s exam that satisfies
          several requirements is only counted once.
        </p>

        <h3>What a card shows</h3>
        <ul>
          <li>
            <strong>Program name</strong>{" "}— opens that program&apos;s dashboard.
          </li>
          <li>
            A summary line describing how the program is configured &mdash;
            which levels it has requirements at (country, region, country set,
            target countries, theatre, global) and whether it is{" "}
            <strong>tiered</strong>.
          </li>
        </ul>
      </>
    ),
  },
  "programs-detail": {
    title: "Program Compliance Dashboard",
    content: (
      <>
        <p>
          Each program dashboard shows compliance status for a partner program.
          The dashboard is fully data-driven — it automatically adapts to how the
          program is configured in <strong>Admin &rsaquo; Program Data</strong>.
        </p>
        <p>
          A single <strong>View</strong> selector at the top drives the whole
          page: a <strong>Level</strong>{" "}dropdown (Global / By Theatre / By Region
          / By Country Set / By Country, limited to the levels the program has
          requirements at) plus a <strong>Value</strong> dropdown for the chosen
          level (which theatre / region / country set / country; hidden for
          Global). Picking a scope shows the <strong>Tier Status</strong> (for
          tiered programs) and the one matching report for that scope.
        </p>
        <p>
          Each view reads <strong>only its own level&apos;s requirements</strong>:
          By Country shows Country requirements, By Region shows Region
          requirements over the region&apos;s countries, By Country Set shows
          Country Set requirements over the countries in the selected
          company&apos;s set, and so on. A view is offered only when the program
          has requirements at that level. <strong>By Country Set</strong>{" "}also
          needs the selected company to have at least one Country Set, because
          each company has its own sets. If you switch company while viewing a
          set the new company does not have, the dashboard goes back to its
          default view.
        </p>
        <p>
          The dashboard reports on <strong>one company at a time</strong>, and it
          follows the company switcher in the page header — the same switcher
          every other page uses. The dashboard has no Company dropdown of its own
          any more; there used to be one, and it could disagree with the header.
          When the header is set to <strong>All companies</strong>{" "}the dashboard
          asks you to choose a company rather than picking one for you, because
          compliance figures added up across companies would not mean anything.
        </p>
        <p>
          Your <strong>View</strong> scope and the{" "}
          <strong>Compliance as of</strong>{" "}horizon are kept in the page address.
          Open someone&apos;s record from a <strong>View students</strong>{" "}list and
          press <strong>Back</strong>{" "}and you return to the same scope rather than
          the default one, and you can bookmark or share a particular view as a
          link.
        </p>

        <h3>Target countries in the By Theatre view</h3>
        <p>
          On a program with <strong>Target countries</strong>{" "}requirements, the{" "}
          <strong>By Theatre</strong>{" "}view gains a <strong>Target countries</strong>{" "}
          picker over the selected company&apos;s Country Sets. Its blank option,{" "}
          <strong>Partner&apos;s configured set</strong>, uses the set named in the
          partner&apos;s settings on <strong>Admin &rsaquo; Partner Specific Program Settings</strong>{" "}
          (shown in brackets, or <em>none configured</em>). Any theatre can be viewed.
        </p>
        <ul>
          <li>
            <strong>Theatre</strong>{" "}requirements are counted across the theatre, and{" "}
            <strong>Target countries</strong>{" "}requirements over the partner&apos;s{" "}
            <strong>target countries</strong>{" "}&mdash; the set&apos;s countries that lie
            inside that theatre. Each requirement says which it was counted over
            (&ldquo;Counted over EMEA (theatre)&rdquo; or &ldquo;Counted over Set A (target
            countries)&rdquo;), and its <strong>View</strong>{" "}list is drawn from that same
            population.
          </li>
          <li>
            A line above the report gives the number of target countries in the theatre,
            which set they come from, lists them, and shows the partner&apos;s{" "}
            <strong>minimum</strong>{" "}and whose rule it is (partner setting or program
            default).
          </li>
          <li>
            Countries in the set but <strong>outside the theatre</strong>{" "}are named in a
            blue note: they count toward neither the minimum nor the target-country
            requirements in this view.
          </li>
          <li>
            When the partner has <strong>fewer target countries than its
            minimum</strong>, a red <em>Minimum target countries not met</em>{" "}notice
            appears and <strong>no tier is reached</strong>, whatever the other figures
            say, until more countries are added to the set. Specialisations are still
            shown as achieved or not, because the minimum is about the partner&apos;s
            footprint rather than who holds what.
          </li>
        </ul>
        <p>
          The <strong>By Country Set</strong>{" "}view works the same way for its own
          minimum: its set picker&apos;s blank option is the partner&apos;s configured set,
          a line above the report gives the number of countries in the set and the minimum,
          and a red <em>Minimum countries in the Country Set not met</em>{" "}notice appears
          when the set holds too few. With no set configured, the page points you to{" "}
          <strong>Admin &rsaquo; Partner Specific Program Settings</strong>.
        </p>

        <h3>Tier Status</h3>
        <p>
          Shown for <strong>tiered</strong> programs, above the report and
          following the page <strong>View</strong>{" "}scope &mdash; at every level,
          including By Region and By Country Set, where it is worked out from
          that level&apos;s own requirements (a specialisation needing a
          certification <em>in each country</em>{" "}counts toward a tier only once
          every country has it). It shows the
          partner&apos;s <strong>highest tier achieved</strong> and progress toward
          the next one. Each tier card shows how many specialisations are achieved
          versus required (and <strong>lists which specialisations</strong>{" "}are
          currently achieved at that scope), plus any Deployment certification requirements
          with their distinct-holder counts (expand a requirement to see the
          per-theatre breakdown). With a &ldquo;Compliance as of&rdquo; horizon
          selected, the banner also shows the projected highest tier once expiring
          certifications drop out.
        </p>
        <p>
          A tiered program&apos;s <strong>Required at every level</strong>{" "}
          requirements are shown once, in their own card above the tiers, with a
          single met / not-met badge. Every tier needs all of them in addition to its
          own criteria, so while any is unmet each tier card says it is not
          reachable until they are. Only those written at the level being viewed
          are counted.
        </p>

        <h3>Country, Region &amp; Country Set Reports</h3>
        <p>
          Shown when the <strong>View</strong> level is By Country, By Region or
          By Country Set (each available when the program has requirements at
          that level). Each column is a specialisation, with rows for the
          training name, required count, and attained count. Green means the
          requirement is met; red means it is not. Click <strong>View</strong>{" "}
          to list the qualifying students (for a region or country set, the
          holders across its countries).
        </p>
        <p>
          On a By Region or By Country Set view each requirement follows its{" "}
          <strong>count mode</strong>. A <em>total</em>{" "}requirement reads{" "}
          <em>N total</em>{" "}and counts distinct holders across the whole area.
          An <em>each country</em>{" "}requirement reads <em>N per country</em>{" "}
          and shows <strong>X / Y countries met</strong>, with the lowest
          country&apos;s count and the total holders across the area beneath it
          &mdash; the row is only met when every country is. Expand it for a per-country breakdown, where each country
          shows its own holders, status and (under a projection) its own
          expiring count. A region or set with no countries never meets an
          each-country requirement. A specialisation is achieved only when all
          of its requirements, of either mode, are met. Exports add{" "}
          <strong>Count Mode</strong>, <strong>Countries Met</strong>{" "}and{" "}
          <strong>Total Holders</strong>{" "}columns on these views, and the PDF
          lists the per-country breakdown under each each-country row.
        </p>
        <p>
          <strong>By Region used to work differently.</strong>{" "}It was built
          from the Country requirements, pooled across the region with the
          per-country quantity unchanged. It now reads Region requirements only,
          so a program that has only Country requirements no longer offers By
          Region &mdash; add Region requirements in Program Data to bring it
          back.
        </p>
        <p>
          Where a specialisation has <strong>Deployment requirements</strong> (tiered
          programs in <em>per-achieved-specialisation</em>{" "}mode), they appear in their own
          sub-section below the qualifying rows. A specialisation is still achieved on its
          qualifying requirements alone, but a tier that uses it also needs these
          deployment requirements — so they&apos;re shown here (with their own met/not-met
          state) rather than hidden. Exports gain a <strong>Purpose</strong> column
          (Qualification / Deployment).
        </p>

        <h3>Theatre Report</h3>
        <p>
          Shown when the <strong>View</strong> level is By Theatre (available when
          the program has Theatre or Target countries requirements). Pick a theatre
          to view its compliance; Target countries requirements are counted over the
          partner&apos;s target countries in it, as described above.
        </p>

        <h3>Trained not certified</h3>
        <p>
          On the By Country, By Region, By Country Set and By Theatre views (where
          target countries are counted over their own population), each{" "}
          <strong>Certification</strong>{" "}requirement has a{" "}
          <strong>Trained not certified</strong>{" "}row under Attained. It counts
          the people in the same population as Attained who hold a current
          instructor-led or OLX training that <em>leads to</em>{" "}that
          certification (set in Training Data), but do not currently hold the
          certification or any of its alternatives. Someone whose certification
          has lapsed counts as not certified; someone whose training has itself
          expired does not count. Click <strong>View</strong>{" "}to list them,
          grouped by the training they hold. Someone holding more than one of
          those trainings is listed under each, so the groups can add up to more
          than the figure, which counts each person once.
        </p>
        <p>
          To compare it with the <strong>Trained But Not Certified</strong>{" "}
          report, set that report&apos;s ILT filter to <strong>Active</strong>,
          narrow it to the same geography and training, and read{" "}
          <strong>Distinct Students</strong>{" "}rather than Gaps (Gaps counts one
          row per person per training). One difference remains by design: the
          report treats anyone who has <em>ever</em>{" "}held the certification as
          certified, so someone whose certification has lapsed appears here but
          not there.
        </p>
        <p>
          These are the people closest to certifying &mdash; the same people
          Compliance Planning ranks first as &ldquo;easy wins&rdquo;. The figure
          is an opportunity rather than a compliance state, so it is never
          coloured red or green. It appears only on Certification requirements,
          because a training can only lead to a certification; Accreditation,
          ILT and OLX requirements show a dash. On an each-country requirement
          it is the total across the area. Under a <strong>Compliance as
          of</strong>{" "}projection it still shows today&apos;s figure. It is not
          shown on the Global view, in Tier Status, or in exports.
        </p>

        <h3>Global Report</h3>
        <p>
          Shown when the <strong>View</strong> level is Global (available when the
          program has global-level requirements). Three presentations are supported
          automatically:
        </p>
        <ul>
          <li>
            <strong>Compliant-theatre count</strong>{" "}— when global rows have no
            specific training, the report shows how many theatres meet all of a
            specialisation&apos;s theatre-level requirements, against a target
            number of compliant theatres. Expand the row to see each included
            theatre&apos;s count against every theatre-level requirement.
          </li>
          <li>
            <strong>Global count with per-theatre minimums</strong> — when a
            requirement has a per-theatre minimum, each specialisation appears as
            a card with a global attained/required total and an expandable
            per-theatre breakdown. The requirement is only met when the global
            total is reached <em>and</em> every theatre meets its minimum.
          </li>
          <li>
            <strong>Global head count</strong>{" "}— when every global row names a
            training and none has a per-theatre minimum, the report is a plain table
            whose figures are people: distinct holders worldwide.
          </li>
        </ul>

        <h3>Alternative Trainings</h3>
        <p>
          If a requirement has alternative trainings configured (OR logic), they
          appear below the primary training name in blue text. Attained counts
          reflect students with <em>any</em> of the accepted trainings (primary
          or alternatives), deduplicated by student.
        </p>

        <h3>Compliance as of (expiry projection)</h3>
        <p>
          The <strong>Compliance as of</strong> selector in the header lets you
          look ahead to see how upcoming certificate expiry will affect
          compliance. Choose <strong>+3</strong>, <strong>+6</strong>, or{" "}
          <strong>+12 months</strong> and every section recomputes compliance as
          it will stand on that future date — any certificate expiring within the
          window simply drops out of the count.
        </p>
        <ul>
          <li>
            Attained figures are shown as <strong>current → projected</strong>{" "}
            (e.g. 5 → 3), with a <em>▼N expiring</em> note for the number of
            people whose qualifying certificate lapses within the window.
          </li>
          <li>
            Items shaded <strong>amber</strong> (and an <em>At Risk</em> status)
            are compliant today but will fall below their requirement by the
            selected horizon — your early warning to schedule renewals.
          </li>
          <li>
            Green stays compliant through the horizon; red is already
            non-compliant today. Set the selector back to <strong>Now</strong> to
            return to a present-day snapshot.
          </li>
        </ul>

        <h3>Export</h3>
        <p>
          Each report section has an Export button to download the compliance
          data as CSV, Excel, or PDF. <strong>CSV and Excel</strong>{" "}give you
          the flat data table — one row per requirement, including theatre
          breakdowns where present — for pivoting in a spreadsheet, and they are
          unchanged.
        </p>
        <p>
          <strong>The PDF mirrors the dashboard.</strong>{" "}Rather than one wide
          table it prints a section per specialisation, each carrying its{" "}
          <strong>Met</strong>{" "}or <strong>Not met</strong>{" "}badge, the same
          red / amber / green shading you see on screen, and attained figures
          combined the way the page shows them instead of split across columns.
          Where a specialisation has <strong>Deployment requirements</strong>{" "}
          they print as their own labelled block beneath its qualifying rows,
          and for a tiered program a <strong>Tier Status</strong>{" "}section
          follows with the highest tier reached, each tier&rsquo;s specialisation
          gate, its achieved specialisations and its deployment requirements with
          their holder counts.
        </p>
        <p>
          When a projection horizon is selected the export reflects that horizon
          throughout and the file name says so: CSV and Excel add{" "}
          <strong>projected</strong>, <strong>expiring</strong>, and{" "}
          <strong>projected-compliant</strong>{" "}columns, while the PDF folds the
          same figures into its combined cells and amber shading.
        </p>
        <p>
          On a By Theatre view with target countries the exports add{" "}
          <strong>Count Mode</strong>, <strong>Countries Met</strong>,{" "}
          <strong>Total Holders</strong>{" "}and a <strong>Population</strong>{" "}column
          at the end (e.g. &ldquo;EMEA (theatre)&rdquo;), and the PDF also lists the
          target set, the target countries and the minimum, notes any countries
          outside the theatre, and shows the <strong>Required at every level</strong>{" "}
          requirements and any unmet minimum in its Tier Status section. Every other
          view&apos;s exports are unchanged.
        </p>
      </>
    ),
  },
  "admin-product-types": {
    title: "Product Types",
    content: (
      <>
        <p>
          Product types are an admin-managed list used to categorise training
          data (for example on the dashboard&apos;s &quot;By Product Type&quot;
          chart and the By Product Type report). Add, rename, or remove the
          product types that fit your catalogue.
        </p>

        <h3>Adding &amp; Renaming</h3>
        <p>
          Use <strong>Add Product Type</strong> to create a new entry. Names must
          be unique (case-insensitive). Renaming a product type updates it
          everywhere it is referenced.
        </p>

        <h3>Colour</h3>
        <p>
          Each product type can be given an optional brand colour. Pick one with
          the saturation/hue picker or type a hex value such as{" "}
          <code>#1a2b3c</code>. Charts that represent products use the colour
          automatically: the dashboard and By Product Type chart colour each
          product&apos;s X-axis label, while the Coverage and Comparison
          (&quot;By Product&quot;) charts colour each product&apos;s series.
          Product types without a colour fall back to a neutral grey, so any
          unconfigured product is visually obvious.
        </p>

        <h3>Deleting</h3>
        <p>
          A product type can only be deleted when no training data references it.
          The <strong>Trainings</strong> column shows the current usage count;
          reassign those trainings to another product type first.
        </p>

        <h3>Import &amp; Export</h3>
        <p>
          Use <strong>Import Product Types</strong> to bulk-create entries from a
          CSV or Excel file with a <code>Name</code> column and an optional{" "}
          <code>Color</code> column (hex value like <code>#1a2b3c</code>). The
          wizard auto-maps the columns, shows a preview, and reports how many
          were created, updated (existing row given a new colour), or skipped.
          Invalid colour cells are reported and the row is imported without a
          colour. <strong>Export</strong> downloads the current list (including
          colour) as CSV, Excel, or PDF.
        </p>

        <h3>Training-data imports</h3>
        <p>
          During a training-data import, product-type cells are matched
          case-insensitively against this list. Unknown values are reported as
          per-row errors rather than being silently changed, so keep this list in
          sync with the values used in your spreadsheets.
        </p>
      </>
    ),
  },
  "admin-specialisations": {
    title: "Specialisations",
    content: (
      <>
        <p>
          Specialisations are the building blocks of partner programs. Each
          specialisation groups the training requirements a partner must meet,
          and tiered programs unlock tiers based on how many specialisations a
          partner has achieved. This page manages the master list.
        </p>

        <h3>Adding &amp; Renaming</h3>
        <p>
          Use <strong>Add Specialisation</strong> to create a new entry. Names
          must be unique. Renaming a specialisation updates it everywhere it is
          referenced (program requirements, tiers, and compliance dashboards).
          You can also still add a specialisation inline from the program-data
          requirement editor — both routes feed the same list.
        </p>

        <h3>Searching &amp; Filtering</h3>
        <p>
          Use the search box to find a specialisation by name. The filter
          switches between <strong>All</strong>, <strong>In use</strong>{" "}
          (referenced by at least one program requirement), and{" "}
          <strong>Unused</strong>. Click a column header to sort by name or by
          usage count.
        </p>

        <h3>Deleting</h3>
        <p>
          A specialisation can only be deleted when no program requirement
          references it. The <strong>Used by programs</strong> column shows the
          current usage count; remove or reassign those requirements first.
        </p>

        <h3>Import &amp; Export</h3>
        <p>
          Use <strong>Import Specialisations</strong> to bulk-create entries
          from a CSV or Excel file with a single <code>Name</code> column. The
          wizard auto-maps the column, shows a preview, and reports how many were
          created or skipped (names that already exist are skipped).{" "}
          <strong>Export</strong> downloads the current list as CSV, Excel, or
          PDF.
        </p>
      </>
    ),
  },
  "country-sets": {
    title: "Country Sets",
    content: (
      <>
        <p>
          A <strong>Country Set</strong>{" "}is a custom group of countries &mdash;
          like a region, but chosen freely rather than taken from Region Data.
          Partner programs can set requirements at the{" "}
          <strong>Country Set</strong>{" "}level, and the program dashboards and
          Compliance Planning can then report <strong>By Country Set</strong>. A
          country may belong to any number of a company&apos;s sets.
        </p>
        <p>
          <strong>Each Country Set belongs to one company.</strong>{" "}Another
          company can have a set with the same name holding different countries,
          or no sets at all. A company&apos;s Admins manage that company&apos;s
          sets, and a SuperAdmin can manage every company&apos;s. The list follows
          the company switcher in the page header; under{" "}
          <strong>All companies</strong>{" "}a <strong>Company</strong>{" "}column
          shows which company owns each set.
        </p>
        <p>
          Sets that existed before Country Sets became per-company were copied
          into <strong>every</strong>{" "}company when the system was updated, so no
          company lost a set it could report against. Each company can now edit
          or delete its own copy without affecting the others.
        </p>

        <h3>Adding &amp; Editing</h3>
        <p>
          Use <strong>Add Country Set</strong>{" "}to create one. Choose the{" "}
          <strong>Company</strong>{" "}it belongs to (the company selected in the
          header is picked for you), give it a <strong>Name</strong>{" "}that is
          unique within that company, an optional{" "}
          <strong>Description</strong>, and pick its countries. If the header is
          showing a different company, it switches to the new set&apos;s company
          so you can see it. A set cannot be moved to another company afterwards:
          when you edit one, its company is shown but cannot be changed. The country picker lists every country in Region
          Data and has a search box, a <strong>Selected only</strong>{" "}toggle and
          a <strong>Clear</strong>{" "}button. To add a whole group at once, choose
          a region and click <strong>Select all in region</strong>, or a theatre
          and <strong>Select all in theatre</strong>{" "}&mdash; you can then
          untick individual countries. Countries whose region is not set yet
          are grouped under <strong>(no region)</strong>{" "}in the region list.
          Only countries that exist in Region Data can be added. A country added
          in Region Data appears in the picker the next time you open it, with
          no page reload needed.
        </p>
        <p>
          Country Set requirements are written once and apply to{" "}
          <em>whichever</em>{" "}set is being viewed, so there is nothing to link a
          set to a program. The requirements are shared by every company; what
          differs is which countries each company&apos;s set holds. When any
          program has Country Set requirements, the page says how many, since
          every set here can then be reported against. A set with no countries
          is allowed but is not offered in the dashboards&apos; set picker, as it
          could only ever show an empty report.
        </p>
        <p>
          Because a set name only means something within one company, a program
          dashboard or Compliance Planning reports <strong>By Country Set</strong>{" "}
          for one company at a time, using that company&apos;s own sets. A
          company with no sets is not offered the <strong>By Country Set</strong>{" "}
          view at all.
        </p>
        <p>
          A company&apos;s sets also serve as its per-program choices on{" "}
          <strong>Admin &rsaquo; Partner Specific Program Settings</strong>: the set a program&apos;s By
          Country Set view opens on, and the set listing the company&apos;s{" "}
          <strong>target countries</strong>{" "}for a program&apos;s By Theatre view (only
          the set&apos;s countries inside the viewed theatre count there). Deleting a set a
          partner uses keeps that partner&apos;s minimums and leaves the set empty.
        </p>
        <p>
          The read-only public API lists each company&apos;s sets and their
          countries at <code>GET /api/public/v1/country-sets</code>, for the
          companies the API key may read. Sets are managed only here.
        </p>

        <h3>Searching &amp; Sorting</h3>
        <p>
          The search box matches a set&apos;s name, its company, its description,
          or any of its countries. Click a column header to sort by name, company,
          description or number of countries. The search and sort are kept in the page
          address, so <strong>Back</strong>{" "}returns you to the same view.
        </p>

        <h3>Deleting</h3>
        <p>
          <strong>Delete</strong>{" "}removes the set and its memberships after a
          confirmation. Programs with Country Set requirements can no longer be
          reported against a deleted set for that company; other companies&apos;
          sets of the same name are not affected. Deleting a company also deletes
          all of its Country Sets.
        </p>

        <h3>Changes made elsewhere</h3>
        <ul>
          <li>
            <strong>Deleting a country</strong>{" "}in Region Data removes it from
            every set it belongs to.
          </li>
          <li>
            <strong>Renaming a country</strong>{" "}in Region Data keeps its set
            memberships &mdash; the sets follow the new name.
          </li>
          <li>
            Backups (full and config) include Country Sets, each recorded with its
            company. A restore puts each set back with the same company, matched
            by name on another system. A set whose company does not exist on the
            system being restored is left out, and the result says how many;
            it is never given to a different company. Restoring an archive taken
            before Country Sets existed leaves the sets on this system in place.
          </li>
        </ul>

        <h3>Import</h3>
        <p>
          <strong>Import Country Sets</strong>{" "}takes a CSV or Excel file with the
          same columns as the export &mdash; <strong>Company</strong>,{" "}
          <strong>Name</strong>, <strong>Description</strong>{" "}and{" "}
          <strong>Countries</strong>{" "}(separated by semicolons or commas, or
          one country per row). Use <strong>Download Template</strong>, or
          export, edit and import the file back.
        </p>
        <ul>
          <li>
            Each set named in the file ends up with <strong>exactly</strong>{" "}the
            countries the file lists for it; sets the file does not mention are
            left alone.
          </li>
          <li>
            The Company cell is matched by name against the companies you can
            access. Rows with a blank Company use the company you pick in the
            dialog.
          </li>
          <li>
            A blank Description keeps the set&apos;s current description.
          </li>
          <li>
            A set with no countries listed is an error. To empty a set on
            purpose, put <strong>none</strong>{" "}in its Countries cell.
          </li>
          <li>
            <strong>Preview</strong>{" "}shows which sets will be created, updated or
            left unchanged, and any errors &mdash; nothing is written until you
            click <strong>Import</strong>. A set with any invalid row (a country
            not in Region Data, or a company you cannot access) is skipped as a
            whole, so it is never saved with countries missing.
          </li>
        </ul>

        <h3>Export</h3>
        <p>
          <strong>Export Country Sets</strong>, next to{" "}
          <strong>Add Country Set</strong>, downloads the list you are looking
          at &mdash; company, name, description and countries &mdash; as CSV,
          Excel, or PDF. It follows the header company selector and the search
          box. Country Sets are also included in both the full and the config
          system backups.
        </p>
      </>
    ),
  },
  "program-partners": {
    title: "Partner Specific Program Settings",
    content: (
      <>
        <p>
          <strong>Partner Specific Program Settings</strong>{" "}holds each partner&apos;s own terms for a
          program. A program&apos;s <strong>By Country Set</strong>{" "}view counts its
          Country Set requirements over a Country Set, and its{" "}
          <strong>By Theatre</strong>{" "}view can count Target countries requirements over
          the partner&apos;s <strong>target countries</strong>{" "}&mdash; the countries in a
          Country Set that lie inside the theatre being viewed. Each view can also require a
          minimum number of countries. This page says, per partner (company) and program:
        </p>
        <ul>
          <li>
            <strong>By Country Set view</strong>{" "}&mdash; <strong>Minimum countries</strong>{" "}
            (how many countries the partner&apos;s Country Set must hold before{" "}
            <em>any</em>{" "}tier is reached in that view) and <strong>Country Set</strong>{" "}
            (which of the company&apos;s own sets that view opens on).
          </li>
          <li>
            <strong>By Theatre view</strong>{" "}&mdash;{" "}
            <strong>Minimum target countries</strong>{" "}(how many of the partner&apos;s target
            countries must lie inside the viewed theatre before any tier is reached there) and{" "}
            <strong>Target Country Set</strong>{" "}(the company&apos;s set that lists its target
            countries). These apply only to programs with Target countries requirements.
          </li>
        </ul>
        <p>
          Leave a minimum blank to use the program&apos;s default for that view; if the
          program has no default either, there is no minimum. Each view has an{" "}
          <strong>Effective minimum</strong>{" "}column showing the number that actually
          applies and whose rule it is &mdash; &ldquo;6 (partner)&rdquo;, &ldquo;3 (program
          default)&rdquo; or &ldquo;No minimum&rdquo;. A country in the target set but
          outside the viewed theatre does not count, so a set of six countries with one
          outside the theatre counts as five there.
        </p>

        <h3>Who can edit</h3>
        <p>
          Partner settings belong to a company, like Country Sets: a company&apos;s Admins
          manage that company&apos;s settings and a SuperAdmin can manage every
          company&apos;s. The program itself and its default minimums stay with the
          SuperAdmin in Program Data. The list follows the company switcher in the page
          header.
        </p>

        <h3>Adding &amp; Editing</h3>
        <p>
          Use <strong>Add Partner Settings</strong>, pick the <strong>Company</strong>{" "}
          and the <strong>Program</strong>{" "}(any program), then fill in either view&apos;s
          section. Each company has at most one row per program. The set lists show only
          that company&apos;s sets. The company and program cannot be changed afterwards;
          delete the row and add a new one instead. If the header is showing a different
          company, it switches to the new row&apos;s company so you can see it.
        </p>
        <p>
          Deleting a Country Set that a partner uses keeps the partner&apos;s minimums and
          leaves that set empty. Deleting the program or the company removes the
          partner&apos;s settings with it.
        </p>

        <h3>Searching &amp; Sorting</h3>
        <p>
          The search box matches the program, the company and either set. Click a column
          header to sort. The search and sort are kept in the page address, so{" "}
          <strong>Back</strong>{" "}returns you to the same view.
        </p>

        <h3>Import &amp; Export</h3>
        <p>
          <strong>Export</strong>{" "}downloads the list as CSV, Excel or PDF, with the
          columns <strong>Program</strong>, <strong>Company</strong>,{" "}
          <strong>Country Set Minimum</strong>, <strong>Country Set</strong>,{" "}
          <strong>Target Minimum</strong>, <strong>Target Country Set</strong>{" "}and the two
          read-only <strong>Effective</strong>{" "}columns. <strong>Import</strong>{" "}takes a
          CSV or Excel file with the first six of those columns, so an export can be edited
          and imported back (the Effective columns are ignored).
        </p>
        <ul>
          <li>
            Each row sets one company&apos;s terms for one program; rows the file does not
            name are left alone.
          </li>
          <li>
            The Company cell is matched against the companies you can access; a blank one
            uses the company picked in the dialog. Each set must be one of that
            company&apos;s own sets.
          </li>
          <li>
            A blank cell keeps the current value, and <strong>none</strong>{" "}clears it.
          </li>
          <li>
            A file from an earlier version still imports: its{" "}
            <strong>Minimum Target Countries</strong>{" "}column is read as Target Minimum and
            its <strong>Target Country Set</strong>{" "}keeps its meaning.
          </li>
          <li>
            <strong>Preview</strong>{" "}shows what will be created, updated or left
            unchanged, and any errors &mdash; nothing is written until you click{" "}
            <strong>Import</strong>.
          </li>
        </ul>
        <p>
          Partner settings are included in both the full and the config backups. A restore
          matches each one to its program, company and sets by name, and leaves out (and
          counts) any whose company or program does not exist on the system being restored
          &mdash; it never gives a partner&apos;s terms to a different company.
        </p>
      </>
    ),
  },
  "api-keys": {
    title: "API Keys",
    content: (
      <>
        <p>
          API keys let trusted third-party systems read your data through the{" "}
          <strong>read-only public API</strong>. Each key is scoped to one or more
          companies and can only <em>read</em> — there is no way to create, change,
          or delete data with a key. This page is SuperAdmin-only.
        </p>

        <h3>Turning the API on and off</h3>
        <p>
          The banner at the top of this page is a <strong>single switch for the whole
          public API</strong>, separate from the individual keys below. It ships{" "}
          <strong>switched off</strong>: until you click <strong>Enable API</strong>,
          every request to <code>/api/public/v1</code> is refused with an HTTP{" "}
          <strong>503</strong>, no matter how many valid, active keys exist.
        </p>
        <ul>
          <li>Use it as a <strong>kill switch</strong> — turning the API off stops all external access at once, without touching your keys, so switching it back on restores access with no re-issuing.</li>
          <li>The switch always wins: while the API is off, a key showing <em>Active</em>{" "}in the table below still can&rsquo;t be used.</li>
          <li>Changes take up to <strong>30 seconds</strong> to take effect, because the setting is briefly cached.</li>
        </ul>

        <h3>Creating a key</h3>
        <ul>
          <li>Click <strong>New API Key</strong>, give it a descriptive name (e.g. &ldquo;Partner CRM sync&rdquo;), and tick the companies it may read.</li>
          <li>Optionally set an <strong>expiry</strong> date; leave it blank for a key that never expires.</li>
          <li>The full key is shown <strong>once</strong>, immediately after creation. Copy it and store it somewhere safe — it is hashed in the database and can never be displayed again. If it&rsquo;s lost, delete the key and create a new one.</li>
        </ul>

        <h3>Using a key</h3>
        <p>
          The calling system sends the key in an <code>Authorization: Bearer &lt;key&gt;</code>{" "}
          header (an <code>X-API-Key</code> header is also accepted) over HTTPS. Available
          endpoints:
        </p>
        <table>
          <thead>
            <tr><th>Endpoint</th><th>Returns</th></tr>
          </thead>
          <tbody>
            <tr><td><code>GET /api/public/v1</code></td><td>Index — confirms the key works and lists its companies and the available endpoints.</td></tr>
            <tr><td><code>GET /api/public/v1/openapi.json</code></td><td>OpenAPI 3.1 description of every endpoint, its query parameters and its response schema.</td></tr>
            <tr><td><code>GET /api/public/v1/students</code></td><td>Student roster for the key&rsquo;s companies.</td></tr>
            <tr><td><code>GET /api/public/v1/training-records</code></td><td>Per-completion training records (latest per learner &amp; training).</td></tr>
            <tr><td><code>GET /api/public/v1/reports/&#123;type&#125;</code></td><td>Report aggregates (e.g. <code>expiring-soon</code>, <code>legacy-gap</code>, <code>learner-scorecard</code>).</td></tr>
            <tr><td><code>GET /api/public/v1/offerings</code></td><td>Offering definitions for the key&rsquo;s companies. Add <code>?country=</code> or <code>?region=</code> for Onshore/Nearshore/Offshore holder counts; <code>?name=</code> for one offering.</td></tr>
            <tr><td><code>GET /api/public/v1/country-sets</code></td><td>The Country Sets owned by the key&rsquo;s companies, each with its countries. <code>?name=</code> for one set.</td></tr>
            <tr><td><code>GET /api/public/v1/programs</code></td><td>Partner program list (levels, per-theatre-minimum flag, tiered flag, and whether the program has Target countries requirements).</td></tr>
            <tr><td><code>GET /api/public/v1/programs/&#123;name&#125;</code></td><td>Per-program compliance — <code>?level=</code> (country, region, countrySet, theatre or global) with the matching <code>?country=</code>/<code>?region=</code>/<code>?countrySet=</code>/<code>?theatre=</code>, and <code>?horizonMonths=</code>. Includes each requirement&rsquo;s count mode and, for Certification requirements, the Trained not certified figure. <code>?trainingTitle=&amp;students=true</code> returns the holder roster; add <code>&amp;trainedNotCertified=true</code> for the people behind that figure. On a By Theatre view with target countries, the report describes the target countries and minimum, and a roster needs <code>?population=theatre</code> or <code>?population=targetCountries</code>.</td></tr>
            <tr><td><code>GET /api/public/v1/programs/planning</code></td><td>Compliance planning, <strong>aggregates only</strong> — roadmap, gaps, risk impacts and totals. <code>?options=true</code> lists the program/tier/specialisation names; <code>?targets=</code> takes a URL-encoded JSON array.</td></tr>
            <tr><td><code>GET /api/public/v1/reports/program-compliance-trend</code></td><td>12 months of compliance history plus a 12-month forecast, per program and specialisation. Target countries requirements are left out: a program&apos;s other requirements are shown and the program named in <code>partialPrograms</code> (or in <code>unsupportedPrograms</code> when nothing else is left).</td></tr>
            <tr><td><code>GET /api/public/v1/reports/renewal-forecast</code></td><td>Projected renewals vs lapses over the next 12 months, with an at-risk-by-training breakdown.</td></tr>
          </tbody>
        </table>
        <p>
          The compliance-trend and renewal-forecast reports are{" "}
          <strong>separate endpoints</strong>, not values for{" "}
          <code>&#123;type&#125;</code> &mdash; passing their names to{" "}
          <code>/reports/&#123;type&#125;</code> returns a 404.
        </p>
        <p>
          On the two program endpoints, <code>?level=</code> decides which
          geography is read: <code>level=country</code> reads only{" "}
          <code>?country=</code>, <code>level=region</code> only{" "}
          <code>?region=</code>, and so on, and each level counts only the
          requirements written at it. Elsewhere, the narrowest of country, region
          and theatre wins.
        </p>
        <p>
          All endpoints accept an optional <code>?companyId=</code> to narrow to a single
          granted company. Asking for a company the key was <strong>not</strong>{" "}
          granted is refused with a <code>400</code> that says so &mdash; it used to come
          back empty, which an integration could not tell apart from a company holding no
          data. The index endpoint lists the ids a key may use.
        </p>
        <p>
          A program report or plan at <code>level=countrySet</code>{" "}must be
          narrowed to <strong>exactly one company</strong>, because each company
          has its own Country Sets and the same set name can mean different
          countries for different companies. A key granted several companies
          must pass <code>?companyId=</code>, or the request is refused with a{" "}
          <code>400</code>. Likewise, the list of Country Set names those
          endpoints return is empty unless the request names a single company.
        </p>
        <p>
          <strong>Point an integration at the OpenAPI document</strong> rather than
          transcribing this table. <code>/api/public/v1/openapi.json</code> describes
          every endpoint above with its parameters, allowed values and response schema,
          so a client generator, Postman or Swagger UI can read it directly. It needs a
          key like everything else; a copy is published in the project&rsquo;s{" "}
          <code>docs/</code> folder on GitHub for reading beforehand.
        </p>
        <p>
          <strong>Compliance planning is returned as aggregates only.</strong> The in-app
          planner also shows <em>who</em> to certify &mdash; named candidates, the full
          eligible pool, and the people whose training lapses inside the renewal window.
          None of those reach the API. A key receives the roadmap, each requirement&rsquo;s
          gap and cost, the requirements those expiries break, and the totals &mdash; enough
          to see the shape and the price of a gap, without handing a third-party system a
          roster of named staff.
        </p>

        <h3>Managing &amp; securing keys</h3>
        <ul>
          <li><strong>Disable</strong> temporarily suspends a key; <strong>Revoke</strong> permanently kills it (a revoked key can never be re-enabled).</li>
          <li><strong>Edit</strong> renames a key, changes its companies, or adjusts its expiry. <strong>Delete</strong> removes it entirely.</li>
          <li>The <strong>Last used</strong> column shows when the key last made a request, so unused keys are easy to spot and clean up. The <strong>Last IP</strong> column shows the source IP of that request (from the <code>X-Forwarded-For</code> header), so you can confirm traffic is coming from where you expect.</li>
          <li>Each key is rate-limited (120 requests per minute); excess requests receive an HTTP 429 with a <code>Retry-After</code> header saying how many seconds to wait. Requests made with an invalid or unknown key are separately throttled per IP (20 failures per 5 minutes), so the API can&rsquo;t be sprayed with key guesses.</li>
          <li>The <strong>Failed API attempts</strong>{" "}panel below the table shows recent rejected requests &mdash; a masked prefix of the key that was tried (plus its name if it matched a known disabled/revoked/expired key), the source IP, the reason, and the time. Use <strong>Unblock IP</strong> to lift the throttle on an address. The log is kept for 30 days.</li>
          <li>Treat keys like passwords: only stored as a hash, never logged, and best sent server-to-server rather than from a browser.</li>
        </ul>
      </>
    ),
  },
};

export function getHelpContent(slug: string): HelpSection | null {
  return helpSections[slug] ?? null;
}
