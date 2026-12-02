import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import QuantitySelector from "./QuantitySelector";

function Harness({ initial = 1 }: { initial?: number }) {
  const [value, setValue] = useState(initial);
  return <QuantitySelector value={value} onChange={setValue} />;
}

describe("QuantitySelector", () => {
  it("рендерит количество и не даёт счётчику стать меньше 1", async () => {
    const user = userEvent.setup();
    render(<Harness initial={1} />);

    expect(screen.getByTestId("quantity")).toHaveTextContent("01");

    const decrease = screen.getByRole("button", { name: "Уменьшить количество" });
    expect(decrease).toBeDisabled();

    fireEvent.click(decrease);
    expect(screen.getByTestId("quantity")).toHaveTextContent("01");

    await user.click(screen.getByRole("button", { name: "Увеличить количество" }));
    expect(screen.getByTestId("quantity")).toHaveTextContent("02");

    await user.click(decrease);
    expect(screen.getByTestId("quantity")).toHaveTextContent("01");
    expect(decrease).toBeDisabled();
  });
});
