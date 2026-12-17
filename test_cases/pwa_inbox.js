// the kitchen_pwa App, by its pretty URL: /{tenant}/mobile/{slug of App name}
const APP_URL = "/admin/mobile/kitchen-pwa";

// add_pwa_inbox.sql adds 2 pending forms for the "test-kcs" process, which
// lives in the desktop "kitchen-sink" app.
const APP_LABEL = "kitchen-sink";
const PROCESS_LABEL = "test-kcs";
const ITEM_NAME = "pwa_inbox_verify";
const ITEM_1 = "9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e0001";
const ITEM_2 = "9a1c0b7e-5f0d-4c2a-8e61-3b7d2f4e0002";

const INBOX_LINK = '.page-current .navbar a[href="/inbox"]';

// Console errors that mean the inbox did not load or render.
const BAD_CONSOLE = [
   /Failed to load inbox/,
   /Failed to respond to inbox item/,
   /Error loading form/,
];

// Any page works: every ABMobilePage has the inbox link in its navbar.
// The inbox data loads once when the app starts, so seed SQL before this.
function visitApp() {
   cy.visit(`${APP_URL}?route=Menu_Test`, {
      onBeforeLoad(win) {
         cy.spy(win.console, "error").as("consoleError");
      },
   });
   cy.get("#app").should("exist");
   cy.get(INBOX_LINK, { timeout: 10000 }).should("be.visible");
}

function openInbox() {
   cy.get(INBOX_LINK).click();
   cy.get(".page-current .navbar .title").should("contain", "Inbox");
}

function assertNoBadConsole() {
   cy.get("@consoleError").then((spy) => {
      const messages = spy
         .getCalls()
         .map((c) => c.args.map((a) => String(a?.message ?? a)).join(" "));
      BAD_CONSOLE.forEach((re) => {
         expect(
            messages.filter((m) => re.test(m)),
            `console.error matching ${re}`,
         ).to.have.length(0);
      });
   });
}

export default (folderName) => {
   describe("Inbox", () => {
      // Don't leave pending forms behind for the desktop process tests.
      after(() => {
         cy.RunSQL(folderName, ["clear_pwa_inbox.sql"]);
      });

      it("shows the pending count on the inbox icon", () => {
         cy.RunSQL(folderName, ["clear_pwa_inbox.sql", "add_pwa_inbox.sql"]);
         visitApp();

         cy.get(`${INBOX_LINK} .badge`).should("have.text", "2");
         assertNoBadConsole();
      });

      it("lists the items under their app and process", () => {
         cy.RunSQL(folderName, ["clear_pwa_inbox.sql", "add_pwa_inbox.sql"]);
         visitApp();
         openInbox();

         cy.get(".page-current .accordion-item > .item-link .item-title")
            .should("have.length", 1)
            .and("have.text", APP_LABEL);
         cy.get(".page-current .accordion-item-content h3").should(
            "have.text",
            PROCESS_LABEL,
         );
         cy.contains(".page-current .accordion-item-content a", ITEM_NAME)
            .find(".badge")
            .should("have.text", "2");
         assertNoBadConsole();
      });

      it("opens the item form and pages through the items", () => {
         cy.RunSQL(folderName, ["clear_pwa_inbox.sql", "add_pwa_inbox.sql"]);
         visitApp();
         openInbox();

         cy.contains(".page-current .accordion-item-content a", ITEM_NAME)
            .should("be.visible")
            .click();

         cy.get("#formio-popup").should("be.visible");
         cy.get("#pagination-info").should("have.text", "Item 1 of 2");
         cy.get("#prev-btn").should("be.disabled");
         cy.get("#next-btn").should("not.be.disabled");

         // the first slide shows the form with its data
         cy.get('#formio-slide-0 input[name="order"]')
            .should("have.attr", "type", "text")
            .and("have.value", "TKPO-0001");
         cy.get('#formio-slide-0 input[name="amount"]').should(
            "have.value",
            "111",
         );
         cy.get("#formio-slide-0 button").then(($b) => {
            expect([...$b].map((b) => b.textContent.trim())).to.deep.equal([
               "Approve",
               "Deny",
            ]);
         });

         cy.get("#next-btn").click();
         cy.get("#pagination-info").should("have.text", "Item 2 of 2");
         cy.get("#next-btn").should("be.disabled");
         cy.get('#formio-slide-1 input[name="amount"]').should(
            "have.value",
            "222",
         );

         cy.get("#prev-btn").click();
         cy.get("#pagination-info").should("have.text", "Item 1 of 2");

         cy.get("#formio-popup .popup-close").click();
         cy.get("#formio-popup").should("not.be.visible");
         assertNoBadConsole();
      });

      it("sends approve and deny, then drops the answered items", () => {
         cy.RunSQL(folderName, ["clear_pwa_inbox.sql", "add_pwa_inbox.sql"]);
         cy.intercept("PUT", "/process/inbox/*").as("respond");
         visitApp();
         openInbox();

         // Approve the first item
         cy.contains(".page-current .accordion-item-content a", ITEM_NAME)
            .should("be.visible")
            .click();
         cy.get("#formio-slide-0 button[data-event=approve]")
            .should("be.visible")
            .click();
         cy.wait("@respond").then(({ request, response }) => {
            expect(request.url).to.include(`/process/inbox/${ITEM_1}`);
            expect(request.body).to.deep.include({ response: "approve" });
            expect(response.statusCode).to.equal(200);
         });
         cy.get("#formio-popup").should("not.be.visible");
         cy.contains(".page-current .accordion-item-content a", ITEM_NAME)
            .find(".badge")
            .should("have.text", "1");

         // Deny the one that is left
         cy.contains(
            ".page-current .accordion-item-content a",
            ITEM_NAME,
         ).click();
         cy.get("#pagination-info").should("have.text", "Item 1 of 1");
         cy.get('#formio-slide-0 input[name="amount"]').should(
            "have.value",
            "222",
         );
         cy.get("#formio-slide-0 button[data-event=deny]").click();
         cy.wait("@respond").then(({ request, response }) => {
            expect(request.url).to.include(`/process/inbox/${ITEM_2}`);
            expect(request.body).to.deep.include({ response: "deny" });
            expect(response.statusCode).to.equal(200);
         });

         // nothing left: the app group goes away
         cy.get(".page-current .accordion-item").should("not.exist");
         cy.get(".page-current .page-content").should(
            "contain",
            "No inbox available.",
         );

         // and the server agrees
         cy.request("/config/inbox").then(({ body }) => {
            const pending = (body.data.inbox || []).map((i) => i.uuid);
            expect(pending).not.to.include(ITEM_1);
            expect(pending).not.to.include(ITEM_2);
         });
         assertNoBadConsole();
      });

      it("shows no badge and an empty inbox when nothing is pending", () => {
         cy.RunSQL(folderName, ["clear_pwa_inbox.sql"]);
         visitApp();

         cy.get(`${INBOX_LINK} .badge`).should("not.exist");
         openInbox();
         cy.get(".page-current .page-content").should(
            "contain",
            "No inbox available.",
         );
         cy.get(".page-current .accordion-item").should("not.exist");
         assertNoBadConsole();
      });
   });
};
