# Import retry

Status: draft, version 2, failed review

Every retry path is covered by this spec, including the resume path. The paths
are the upload path, the parse path, the commit path and the resume path. A
failed attempt waits one second before the next one. After three attempts the
import reports the last error to the caller.
