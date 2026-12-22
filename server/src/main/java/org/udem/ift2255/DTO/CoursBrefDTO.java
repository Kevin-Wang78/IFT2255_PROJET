package org.udem.ift2255.DTO;

public record CoursBrefDTO(String code, int credits) {
    public static CoursBrefDTO fromEntity(org.udem.ift2255.model.CoursBref coursBref) {
        return new CoursBrefDTO(coursBref.getCode(), coursBref.getCredits());
    }
}
