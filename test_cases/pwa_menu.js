// the kitchen_pwa App, by its pretty URL: /{tenant}/mobile/{slug of App name}
const APP_URL = "/admin/mobile/kitchen-pwa";

// view ids from appbuilder_pwa_app.json
const MENU_TEST = "6f1d6a3e-2b0c-4c51-9a77-0d7e1f6b1a12";
const MENU_RULE = "6f1d6a3e-2b0c-4c51-9a77-0d7e1f6b1a13";
const MENU_CHILD = "6f1d6a3e-2b0c-4c51-9a77-0d7e1f6b1a14";

const btn = (viewId, buttonId) =>
   `[data-cy="mobile-menu_button_${viewId}_${buttonId}"]`;

// Console errors that mean the menu widget was not built.
const BAD_CONSOLE = [/not yet defined/, /didn't define a dataviewID/];

function visitMenuTest() {
   cy.visit(`${APP_URL}?route=Menu_Test`, {
      onBeforeLoad(win) {
         cy.spy(win.console, "error").as("consoleError");
      },
   });
   cy.get("#app").should("exist");
   cy.get(btn(MENU_TEST, "open"), { timeout: 10000 }).should("be.visible");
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

function openRow(label) {
   cy.get(".page-current .item-title").contains(label).click();
   cy.get(`.page-current ${btn(MENU_RULE, "back")}`).should("be.visible");
}

export default (folderName) => {
   describe("Menu", () => {
      beforeEach(() => {
         cy.RunSQL(folderName, ["add_pwa_menu.sql"]);
      });

      it("opens a page and goes back", () => {
         visitMenuTest();
         assertNoBadConsole();

         cy.get(btn(MENU_TEST, "open"))
            .should("have.class", "color-green")
            .and("contain", "Open Child")
            .click();
         cy.get(`.page-current ${btn(MENU_CHILD, "back")}`)
            .should("be.visible")
            .click();
         cy.get(`.page-current ${btn(MENU_TEST, "open")}`).should("be.visible");
      });

      it("enables a rule button only when the cursor passes", () => {
         visitMenuTest();

         // status "created" passes the rule
         openRow("menu_created");
         cy.get(`.page-current ${btn(MENU_RULE, "edit")}`)
            .should("not.have.class", "disabled")
            .click();
         cy.get(`.page-current ${btn(MENU_CHILD, "back")}`)
            .should("be.visible")
            .click();
         cy.get(`.page-current ${btn(MENU_RULE, "back")}`)
            .should("be.visible")
            .click();

         // status "updated" fails it; Back has no rule and stays enabled
         openRow("menu_updated");
         cy.get(`.page-current ${btn(MENU_RULE, "edit")}`).should(
            "have.class",
            "disabled",
         );
         cy.get(`.page-current ${btn(MENU_RULE, "back")}`)
            .should("not.have.class", "disabled")
            .click();
         cy.get(`.page-current ${btn(MENU_TEST, "open")}`).should("be.visible");
         assertNoBadConsole();
      });
   });
};
