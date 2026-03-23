package errors

import (
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

func NotFound(msg string) error {
	return status.Error(codes.NotFound, msg)
}

func InvalidArg(msg string) error {
	return status.Error(codes.InvalidArgument, msg)
}

func AlreadyExists(msg string) error {
	return status.Error(codes.AlreadyExists, msg)
}

func FailedPrecondition(msg string) error {
	return status.Error(codes.FailedPrecondition, msg)
}

func Internal(err error) error {
	return status.Error(codes.Internal, err.Error())
}

func PermissionDenied(msg string) error {
	return status.Error(codes.PermissionDenied, msg)
}

func Unauthenticated(msg string) error {
	return status.Error(codes.Unauthenticated, msg)
}
