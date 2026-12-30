package db

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestSplitSQLStatements(t *testing.T) {
	sql := "-- comment line\nCREATE TABLE a (id INT); /* block ; comment */\nINSERT INTO a VALUES ('semi;colon');\n"
	stmts := splitSQLStatements(sql)
	if len(stmts) != 2 {
		t.Fatalf("expected 2 statements, got %d: %#v", len(stmts), stmts)
	}
	if !strings.HasPrefix(stmts[0], "CREATE TABLE a") || !strings.HasPrefix(stmts[1], "INSERT INTO a") {
		t.Fatalf("unexpected statements: %#v", stmts)
	}
}

func TestRunSQLDirSkipsRollbackScripts(t *testing.T) {
	// A nil gorm.DB would panic if any statement were executed; only V*.sql are read.
	dir := t.TempDir()
	if err := os.WriteFile(filepath.Join(dir, "R0001__drop.sql"), []byte("DROP TABLE user;"), 0600); err != nil {
		t.Fatal(err)
	}
	if err := RunSQLDir(nil, dir); err != nil {
		t.Fatalf("rollback scripts must be skipped: %v", err)
	}
}
