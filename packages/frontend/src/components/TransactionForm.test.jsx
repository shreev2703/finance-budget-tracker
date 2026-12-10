// Component test for TransactionForm: one React component on its own, with its internal
// state (8 useState hooks) driven through its inputs and buttons. Written with Vitest,
// whose describe/test/expect/vi API is the same as Jest's.
import { describe, expect, test, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "../apiError.js";
import { TransactionForm } from "./TransactionForm.jsx";

vi.mock("../api", async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    api: { addTransaction: vi.fn(), updateTransaction: vi.fn() },
  };
});
const { api } = await import("../api");

const CATEGORIES = [
  { id: 1, name: "Allowance", type: "INCOME" },
  { id: 3, name: "Groceries", type: "EXPENSE" },
  { id: 4, name: "Dining Out", type: "EXPENSE" },
];

function renderForm(props = {}) {
  const onClose = vi.fn();
  const onSaved = vi.fn();
  render(
    <TransactionForm
      categories={CATEGORIES}
      onClose={onClose}
      onSaved={onSaved}
      {...props}
    />,
  );
  return { onClose, onSaved };
}

const optionNames = () =>
  within(screen.getByLabelText("Category"))
    .getAllByRole("option")
    .map((option) => option.textContent);

beforeEach(() => {
  api.addTransaction.mockReset().mockResolvedValue({});
  api.updateTransaction.mockReset().mockResolvedValue({});
});

describe("TransactionForm", () => {
  test("starts as an expense and switching to income swaps the categories and the button", async () => {
    const user = userEvent.setup();
    renderForm();

    expect(screen.getByRole("radio", { name: "Expense" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(optionNames()).toEqual(["Choose…", "Groceries", "Dining Out"]);
    expect(
      screen.getByRole("button", { name: "Add expense" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Income" }));
    expect(screen.getByRole("radio", { name: "Income" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(optionNames()).toEqual(["Choose…", "Allowance"]);
    expect(
      screen.getByRole("button", { name: "Add income" }),
    ).toBeInTheDocument();
  });

  test("sends what the user typed and tells the page it was saved", async () => {
    const user = userEvent.setup();
    const { onSaved } = renderForm();

    await user.type(screen.getByLabelText("Amount ($)"), "12.50");
    await user.selectOptions(screen.getByLabelText("Category"), "Dining Out");
    await user.clear(screen.getByLabelText("Date"));
    await user.type(screen.getByLabelText("Date"), "2026-12-01");
    await user.type(screen.getByLabelText("Note"), "Lunch with friends");
    await user.click(screen.getByRole("button", { name: "Add expense" }));

    expect(api.addTransaction).toHaveBeenCalledWith({
      type: "EXPENSE",
      amount: 12.5,
      categoryId: 4,
      date: "2026-12-01",
      note: "Lunch with friends",
    });
    expect(onSaved).toHaveBeenCalledOnce();
  });

  test("shows the API's errors, keeps the form open, and lets the user try again", async () => {
    api.addTransaction.mockRejectedValue(
      new ApiError(400, "Invalid transaction", [
        "amount must be a positive number",
      ]),
    );
    const user = userEvent.setup();
    const { onSaved } = renderForm();

    await user.selectOptions(screen.getByLabelText("Category"), "Groceries");
    await user.click(screen.getByRole("button", { name: "Add expense" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "amount must be a positive number",
    );
    expect(onSaved).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Add expense" })).toBeEnabled();
  });

  test("in edit mode it starts filled in and saves changes to the same transaction", async () => {
    const user = userEvent.setup();
    renderForm({
      transaction: {
        id: 42,
        type: "EXPENSE",
        amountCents: 4275,
        categoryId: 3,
        date: "2026-12-02",
        note: "Trader Joe's",
      },
    });

    expect(
      screen.getByRole("heading", { name: "Edit transaction" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Amount ($)")).toHaveValue(42.75);
    expect(screen.getByLabelText("Category")).toHaveValue("3");

    await user.clear(screen.getByLabelText("Amount ($)"));
    await user.type(screen.getByLabelText("Amount ($)"), "40");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(api.updateTransaction).toHaveBeenCalledWith(42, {
      type: "EXPENSE",
      amount: 40,
      categoryId: 3,
      date: "2026-12-02",
      note: "Trader Joe's",
    });
    expect(api.addTransaction).not.toHaveBeenCalled();
  });

  test("Cancel closes the form without saving", async () => {
    const user = userEvent.setup();
    const { onClose } = renderForm();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(api.addTransaction).not.toHaveBeenCalled();
  });
});
