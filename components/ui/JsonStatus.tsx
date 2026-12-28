type JsonStatusProps = {
  /** Lets the text area point to the error with `aria-describedby`. */
  errorId: string;
  error: string | null;
  errorPrefix: string;
  /** null when there is nothing to validate. */
  validText: string | null;
};

const JsonStatus = ({ errorId, error, errorPrefix, validText }: JsonStatusProps) => (
  <div>
    {error ? (
      <p id={errorId} className="text-sm text-rose-600 dark:text-rose-300">
        {errorPrefix}: {error}
      </p>
    ) : (
      validText && <p className="text-xs text-gray-600 dark:text-slate-400">{validText}</p>
    )}
    {/* Announces only valid <-> invalid: the error text changes on every key and would talk over typing. */}
    <p role="status" className="sr-only">
      {error ? "Invalid JSON" : validText ? "Valid JSON" : ""}
    </p>
  </div>
);

export default JsonStatus;
