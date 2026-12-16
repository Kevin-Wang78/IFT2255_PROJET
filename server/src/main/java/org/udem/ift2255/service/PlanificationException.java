package org.udem.ift2255.service;
public class PlanificationException extends RuntimeException {
    private final int status;
    public PlanificationException(int status, String message) { super(message); this.status = status; }
    public int status() { return status; }
}
