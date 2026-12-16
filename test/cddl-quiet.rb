# Preloaded by the schema tests where all they need is the tool's verdict that an
# instance fails. The tool builds its report on a rejection while it validates,
# and each array it fails to complete folds the whole report so far into its next
# message. So the report can double with every arm a part could have matched, and
# a state bundle's parts have enough arms to take minutes on one rejection. The
# validation itself takes milliseconds, and the exit code is all a test reads.
require "cddl"

module CddlQuiet
  def validate_result(check)
    check || false
  end
end

CDDL::Parser.prepend(CddlQuiet)
