import { render, screen } from "@testing-library/react";
import ErrorMessage from "./ErrorMessage";
import LoadingSpinner from "./Loading.Spinner";

it("ErrorMessage renders the given message", () => {
  render(<ErrorMessage message="Error: x" onRetry={() => {}} />);
  expect(screen.getByText("Error: x")).toBeInTheDocument();
});

it("LoadingSpinner renders a loading label", () => {
  render(<LoadingSpinner />);
  expect(screen.getByText("Loading...")).toBeInTheDocument();
});
