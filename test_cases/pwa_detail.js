const APP_URL = "/mobile/app/admin/c355634c-42ca-4317-a086-3aeb4f750d8b";

// ids from appbuilder_pwa_app.json
const DETAIL = "6f1d6a3e-2b0c-4c51-9a77-0d7e1f6b1b12";
const F_LABEL = "06a93149-590d-4e4f-9463-5ff43a689fd1";
const F_STATUS = "d3fc05dc-80a9-45bc-a44c-202c4b1afe61";
const F_TEXT = "1c3f7b7a-97c1-4602-b966-97d1e15c207d";

const value = (fieldId) =>
   `.page-current [data-cy="mobile-detail_value_${DETAIL}_${fieldId}"]`;

// Console errors that mean the detail widget was not built.
const BAD_CONSOLE = [/not yet defined/, /didn't define a dataviewID/];

function visit(route) {
   cy.visit(`${APP_URL}?route=${route}`, {
      onBeforeLoad(win) {
         cy.spy(win.console, "error").as("consoleError");
      },
   });
   cy.get("#app").should("exist");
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
   cy.get(`.page-current [data-cy="mobile-detail_${DETAIL}"]`).should(
      "be.visible",
   );
}

export default (folderName) => {
   describe("Detail", () => {
      beforeEach(() => {
         cy.RunSQL(folderName, ["add_pwa_detail.sql"]);
      });

      it("shows the empty text when no row is picked", () => {
         visit("Detail_View");
         cy.get(`[data-cy="mobile-detail_empty_${DETAIL}"]`, { timeout: 10000 })
            .should("be.visible")
            .and("contain", "Pick a row first.");
         assertNoBadConsole();
      });

      it("shows the fields of the picked row", () => {
         visit("Detail_Test");

         openRow("detail_one");
         cy.get(value(F_LABEL))
            .should("have.class", "block-title-large")
            .and("contain", "detail_one");
         cy.get(value(F_STATUS)).should("contain", "created");
         // text is shown twice: a normal row and the total bar
         cy.get(value(F_TEXT)).should("have.length", 2);
         cy.get(value(F_TEXT)).each(($el) => {
            expect($el.text()).to.contain("first text");
         });
         cy.get(".page-current .ab-mobile-detail-total").should(
            "contain",
            "first text",
         );

         // a different row shows its own values
         cy.get(".page-current .link.back").click();
         openRow("detail_two");
         cy.get(value(F_LABEL)).should("contain", "detail_two");
         cy.get(value(F_STATUS)).should("contain", "updated");
         cy.get(".page-current .ab-mobile-detail-total").should(
            "contain",
            "second text",
         );
         assertNoBadConsole();
      });
   });
};
